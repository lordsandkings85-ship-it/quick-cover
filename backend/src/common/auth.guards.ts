import { SetMetadata, Injectable, CanActivate, ExecutionContext, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);

export const PERMISSIONS_KEY = 'permissions';
export const RequirePermissions = (...permissions: string[]) => SetMetadata(PERMISSIONS_KEY, permissions);

export interface AuthPrincipal {
  sub: string;
  userType: string;
  roles: string[];
  permissions: string[];
  sessionId: string;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const header = req.headers?.authorization;
    if (!header || typeof header !== 'string' || !header.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing Bearer access token.');
    }
    try {
      const token = header.slice(7);
      const payload = this.jwt.verify<AuthPrincipal>(token, {
        secret: process.env.JWT_ACCESS_SECRET,
      });
      req.user = payload;
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired access token.');
    }
  }
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const requiredPerms = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles?.length && !requiredPerms?.length) return true;

    const req = context.switchToHttp().getRequest();
    const user: AuthPrincipal | undefined = req.user;
    if (!user) throw new UnauthorizedException('Authentication required.');

    if (user.roles.includes('ADMIN')) return true;

    if (requiredRoles?.length && !requiredRoles.some((r) => user.roles.includes(r))) {
      throw new ForbiddenException('Insufficient role privileges.');
    }
    if (requiredPerms?.length && !requiredPerms.every((p) => user.permissions.includes(p))) {
      throw new ForbiddenException('Missing required permission.');
    }
    return true;
  }
}
