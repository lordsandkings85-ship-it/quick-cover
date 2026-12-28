import {
  Controller,
  Get,
  Post,
  Body,
  Req,
  Injectable,
  Module,
  UnauthorizedException,
  BadRequestException,
  HttpException,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { IsString, Matches, MinLength, IsOptional } from 'class-validator';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { Request } from 'express';
import { PrismaService } from '../../prisma/prisma.module';
import { JwtAuthGuard } from '../../common/auth.guards';
import {
  generateNumericOtp,
  generateOpaqueToken,
  sha256Hex,
  verifyPassword,
} from '../../common/crypto.util';

class RequestOtpDto {
  @IsString()
  @Matches(/^[6-9]\d{9}$/)
  phone!: string;
}

class VerifyOtpDto {
  @IsString()
  @Matches(/^[6-9]\d{9}$/)
  phone!: string;

  @IsString()
  @Matches(/^\d{6}$/)
  otp!: string;
}

class StaffLoginDto {
  @IsString()
  identifier!: string;

  @IsString()
  @MinLength(8)
  password!: string;
}

class RefreshDto {
  @IsString()
  @IsOptional()
  refreshToken?: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async requestCustomerOtp(phone: string, ipAddress?: string) {
    const windowStart = new Date(Date.now() - 10 * 60 * 1000);
    const recentCount = await this.prisma.otpChallenge.count({
      where: { phone, createdAt: { gte: windowStart } },
    });
    if (recentCount >= 5) {
      throw new HttpException('Too many OTP requests. Retry after 10 minutes.', HttpStatus.TOO_MANY_REQUESTS);
    }

    const ttlSeconds = Number(process.env.OTP_TTL_SECONDS || 300);
    const maxAttempts = Number(process.env.OTP_MAX_ATTEMPTS || 5);
    const otp = generateNumericOtp(6);

    await this.prisma.otpChallenge.create({
      data: {
        phone,
        otpHash: sha256Hex(otp),
        maxAttempts,
        expiresAt: new Date(Date.now() + ttlSeconds * 1000),
        ipAddress,
      },
    });

    // Deliver via configured MSG91 / WhatsApp Business provider in production.
    return {
      sent: true,
      expiresInSeconds: ttlSeconds,
      deliveryMode: process.env.MSG91_AUTH_KEY ? 'sms_provider' : 'unconfigured_provider',
    };
  }

  async verifyCustomerOtp(phone: string, otp: string, meta: { ip?: string; userAgent?: string }) {
    const challenge = await this.prisma.otpChallenge.findFirst({
      where: { phone, consumedAt: null },
      orderBy: { createdAt: 'desc' },
    });

    if (!challenge || challenge.expiresAt < new Date()) {
      throw new UnauthorizedException('OTP expired or not found.');
    }
    if (challenge.attempts >= challenge.maxAttempts) {
      throw new UnauthorizedException('OTP locked due to maximum failed attempts.');
    }
    if (challenge.otpHash !== sha256Hex(otp)) {
      await this.prisma.otpChallenge.update({
        where: { id: challenge.id },
        data: { attempts: { increment: 1 } },
      });
      throw new UnauthorizedException('Invalid OTP.');
    }

    await this.prisma.otpChallenge.update({
      where: { id: challenge.id },
      data: { consumedAt: new Date() },
    });

    let user = await this.prisma.user.findUnique({
      where: { phone },
      include: { roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } } },
    });

    if (!user) {
      const customerRole = await this.prisma.role.findUnique({ where: { code: 'CUSTOMER' } });
      user = await this.prisma.user.create({
        data: {
          phone,
          userType: 'CUSTOMER',
          customerProfile: { create: { fullName: 'QuickCover Customer' } },
          roles: customerRole ? { create: { roleId: customerRole.id } } : undefined,
        },
        include: { roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } } },
      });
    }

    return this.issueTokens(user, meta);
  }

  async staffLogin(identifier: string, password: string, meta: { ip?: string; userAgent?: string }) {
    const trimmed = identifier.trim();
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email: { equals: trimmed, mode: 'insensitive' } },
          { phone: trimmed },
        ],
      },
      include: { roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } } },
    });

    if (!user || user.userType === 'CUSTOMER' || !user.passwordHash || !user.isActive) {
      throw new UnauthorizedException('Invalid credentials.');
    }
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new UnauthorizedException('Account temporarily locked due to failed attempts.');
    }

    if (!verifyPassword(password, user.passwordHash)) {
      const nextFails = user.failedLogins + 1;
      const lockoutMin = Number(process.env.ACCOUNT_LOCKOUT_MINUTES || 15);
      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          failedLogins: nextFails,
          lockedUntil: nextFails >= 5 ? new Date(Date.now() + lockoutMin * 60 * 1000) : null,
        },
      });
      throw new UnauthorizedException('Invalid credentials.');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() },
    });

    return this.issueTokens(user, meta);
  }

  async rotateRefreshToken(rawRefreshToken: string, meta: { ip?: string; userAgent?: string }) {
    if (!rawRefreshToken) throw new BadRequestException('Refresh token is required.');
    const hash = sha256Hex(rawRefreshToken);

    const existing = await this.prisma.authSession.findUnique({
      where: { refreshTokenHash: hash },
      include: {
        user: {
          include: { roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } } },
        },
      },
    });

    if (!existing || existing.revokedAt || existing.expiresAt < new Date() || !existing.user.isActive) {
      throw new UnauthorizedException('Refresh session is invalid or revoked.');
    }

    const issued = await this.issueTokens(existing.user, meta);
    await this.prisma.authSession.update({
      where: { id: existing.id },
      data: { revokedAt: new Date(), replacedById: issued.sessionId },
    });
    return issued;
  }

  async revokeSession(sessionId: string) {
    await this.prisma.authSession.updateMany({
      where: { id: sessionId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { revoked: true };
  }

  private async issueTokens(user: any, meta: { ip?: string; userAgent?: string }) {
    const roles: string[] = user.roles.map((ur: any) => ur.role.code);
    const permissions: string[] = Array.from(
      new Set(
        user.roles.flatMap((ur: any) => ur.role.permissions.map((rp: any) => rp.permission.code)),
      ),
    );

    const rawRefresh = generateOpaqueToken();
    const ttlDays = Number(process.env.JWT_REFRESH_TTL_DAYS || 30);

    const session = await this.prisma.authSession.create({
      data: {
        userId: user.id,
        refreshTokenHash: sha256Hex(rawRefresh),
        ipAddress: meta.ip,
        userAgent: meta.userAgent,
        expiresAt: new Date(Date.now() + ttlDays * 24 * 60 * 60 * 1000),
      },
    });

    const accessToken = this.jwt.sign(
      { sub: user.id, userType: user.userType, roles, permissions, sessionId: session.id },
      { secret: process.env.JWT_ACCESS_SECRET, expiresIn: process.env.JWT_ACCESS_TTL || '15m' },
    );

    return {
      sessionId: session.id,
      accessToken,
      refreshToken: rawRefresh,
      user: { id: user.id, phone: user.phone, email: user.email, userType: user.userType, roles, permissions },
    };
  }
}

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('otp/request')
  requestOtp(@Body() dto: RequestOtpDto, @Req() req: Request) {
    return this.auth.requestCustomerOtp(dto.phone, req.ip);
  }

  @Post('request-otp')
  requestOtpAlias(@Body() dto: RequestOtpDto, @Req() req: Request) {
    return this.auth.requestCustomerOtp(dto.phone, req.ip);
  }

  @Post('otp/verify')
  verifyOtp(@Body() dto: VerifyOtpDto, @Req() req: Request) {
    return this.auth.verifyCustomerOtp(dto.phone, dto.otp, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }

  @Post('verify-otp')
  verifyOtpAlias(@Body() dto: VerifyOtpDto, @Req() req: Request) {
    return this.auth.verifyCustomerOtp(dto.phone, dto.otp, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }

  @Get('me')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  me(@Req() req: any) {
    return {
      userId: req.user.sub,
      userType: req.user.userType,
      roles: req.user.roles,
      permissions: req.user.permissions,
    };
  }

  @Post('login')
  login(@Body() dto: StaffLoginDto, @Req() req: Request) {
    return this.auth.staffLogin(dto.identifier, dto.password, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }

  @Post('refresh')
  refresh(@Body() dto: RefreshDto, @Req() req: Request) {
    return this.auth.rotateRefreshToken(dto.refreshToken || '', {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }

  @Post('logout')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  logout(@Req() req: any) {
    return this.auth.revokeSession(req.user.sessionId);
  }
}

@Module({
  imports: [JwtModule.register({})],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [JwtModule, AuthService],
})
export class AuthModule {}
