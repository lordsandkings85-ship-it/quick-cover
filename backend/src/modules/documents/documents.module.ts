import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  Req,
  UseGuards,
  Injectable,
  Module,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { IsString, IsNumber, Min, IsOptional } from 'class-validator';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../../prisma/prisma.module';
import { JwtAuthGuard } from '../../common/auth.guards';
import { detectAllowedFileSignature } from '../../common/reliability.util';
import { AuthModule } from '../auth/auth.module';

class RegisterDocumentDto {
  @IsString() storageKey!: string;
  @IsString() originalName!: string;
  @IsString() mimeType!: string;
  @IsNumber() @Min(1) sizeBytes!: number;
  @IsString() sha256!: string;
  @IsString() @IsOptional() headerBase64?: string;
}

@Injectable()
export class DocumentsService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.document.findMany({ orderBy: { createdAt: 'desc' }, take: 100 });
  }

  async findById(id: string) {
    const doc = await this.prisma.document.findUnique({ where: { id } });
    if (!doc) throw new NotFoundException('Document not found.');
    return doc;
  }

  register(dto: RegisterDocumentDto, actorUserId: string) {
    if (dto.headerBase64) {
      const detected = detectAllowedFileSignature(Buffer.from(dto.headerBase64, 'base64'));
      if (!detected) {
        throw new BadRequestException('Unsupported or invalid file signature. Only PDF, PNG, and JPEG are allowed.');
      }
    }
    return this.prisma.document.create({
      data: {
        storageKey: dto.storageKey,
        originalName: dto.originalName,
        mimeType: dto.mimeType,
        sizeBytes: dto.sizeBytes,
        sha256: dto.sha256,
        storageDriver: process.env.STORAGE_DRIVER || 'private_s3_unconfigured',
        uploadedByUserId: actorUserId,
      },
    });
  }

  async remove(id: string, actorUserId: string) {
    await this.findById(id);
    await this.prisma.document.delete({ where: { id } });
    await this.prisma.auditLog.create({
      data: { actorUserId, action: 'DOCUMENT_DELETED', entity: 'documents', entityId: id },
    });
    return { deleted: true, id };
  }
}

@ApiTags('documents')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('documents')
export class DocumentsController {
  constructor(private readonly docs: DocumentsService) {}

  @Get()
  list() {
    return this.docs.list();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.docs.findById(id);
  }

  @Post()
  register(@Body() dto: RegisterDocumentDto, @Req() req: any) {
    return this.docs.register(dto, req.user.sub);
  }

  @Post('upload')
  upload(@Body() dto: RegisterDocumentDto, @Req() req: any) {
    return this.docs.register(dto, req.user.sub);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Req() req: any) {
    return this.docs.remove(id, req.user.sub);
  }
}

@Module({ imports: [AuthModule], controllers: [DocumentsController], providers: [DocumentsService] })
export class DocumentsModule {}