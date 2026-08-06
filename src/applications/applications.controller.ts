import { Body, Controller, Get, Post, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';
import { ApplicationsService } from './applications.service';
import { CreateSupplierApplicationDto } from './dto/create-supplier-application.dto';
import { CreatePartnerApplicationDto } from './dto/create-partner-application.dto';
import { CurrentUser } from '../auth/current-user.decorator';
import type { JwtPayload } from '../auth/auth.service';

type UploadedLicenseFile = { buffer: Buffer; mimetype: string; originalname: string; size: number };

// نقاط تسجيل ذاتي للعملاء — تحتاج حساب حقيقي (JWT) لأنها ترتبط بمستخدم فعلاً.
@Controller('applications')
@UseGuards(AuthGuard('jwt'))
export class ApplicationsController {
  constructor(private readonly applications: ApplicationsService) {}

  @Post('supplier')
  createSupplier(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreateSupplierApplicationDto,
    @Req() req: Request,
  ) {
    return this.applications.createSupplierApplication(user.sub, dto, clientIp(req));
  }

  @Post('partner')
  @UseInterceptors(FileInterceptor('license', { limits: { fileSize: 10 * 1024 * 1024 } }))
  createPartner(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreatePartnerApplicationDto,
    @UploadedFile() file: UploadedLicenseFile | undefined,
    @Req() req: Request,
  ) {
    return this.applications.createPartnerApplication(user.sub, dto, clientIp(req), file);
  }

  @Get('mine')
  mine(@CurrentUser() user: JwtPayload) {
    return this.applications.listMyApplications(user.sub);
  }
}

function clientIp(req: Request): string | null {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length) return forwarded.split(',')[0].trim();
  return req.ip ?? null;
}
