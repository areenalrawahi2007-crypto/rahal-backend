import { Controller, Get, Post, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import * as QRCode from 'qrcode';
import { WhatsappService } from './whatsapp.service';
import { AdminAuthGuard } from '../admin/admin-auth.guard';

// نقاط خاصة بالأدمن فقط لربط رقم واتساب الشركة ومتابعة حالة الاتصال — محمية بكلمة مرور الأدمن.
@Controller('whatsapp')
@UseGuards(AdminAuthGuard)
export class WhatsappController {
  constructor(private readonly whatsappService: WhatsappService) {}

  @Get('status')
  getStatus() {
    return {
      status: this.whatsappService.getStatus(),
      connectedNumber: this.whatsappService.getConnectedNumber(),
    };
  }

  // نسخة JSON من رمز QR — تستخدمها صفحة لوحة الإدارة بموقع رحال لعرضه مباشرة بدون iframe.
  @Get('qr-data')
  async getQrData() {
    const status = this.whatsappService.getStatus();
    const qr = this.whatsappService.getLatestQr();
    const qrDataUrl = qr ? await QRCode.toDataURL(qr, { width: 320 }) : null;
    return { status, qrDataUrl, connectedNumber: this.whatsappService.getConnectedNumber() };
  }

  // يفصل رقم واتساب الحالي ويمسح جلسته، ويبدأ توليد QR جديد لربط رقم مختلف.
  @Post('reset')
  async reset() {
    await this.whatsappService.resetConnection();
    return { ok: true };
  }

  // يفتح صفحة بسيطة فيها صورة QR يمسحها موظف الشركة من "الأجهزة المرتبطة" بواتساب.
  @Get('qr')
  async getQr(@Res() res: Response) {
    const qr = this.whatsappService.getLatestQr();
    const status = this.whatsappService.getStatus();

    if (status === 'connected') {
      res.type('html').send(`
        <div style="font-family:sans-serif;text-align:center;padding:60px">
          <h2>✅ واتساب متصل بالفعل</h2>
          <p>ما تحتاج تمسح QR — الجهاز مرتبط ويشتغل.</p>
        </div>
      `);
      return;
    }

    if (!qr) {
      res.type('html').send(`
        <div style="font-family:sans-serif;text-align:center;padding:60px">
          <h2>⏳ جاري تجهيز رمز الربط...</h2>
          <p>حدّث الصفحة بعد ثوانٍ.</p>
        </div>
      `);
      return;
    }

    const qrImageDataUrl = await QRCode.toDataURL(qr, { width: 320 });
    res.type('html').send(`
      <div style="font-family:sans-serif;text-align:center;padding:40px">
        <h2>امسح الرمز من واتساب الشركة</h2>
        <p>افتح واتساب على جوال الشركة → الإعدادات → الأجهزة المرتبطة → ربط جهاز</p>
        <img src="${qrImageDataUrl}" alt="WhatsApp QR" style="margin-top:20px" />
        <p style="color:#888;font-size:13px;margin-top:16px">الصفحة تتحدّث تلقائيًا كل 20 ثانية</p>
        <script>setTimeout(() => location.reload(), 20000)</script>
      </div>
    `);
  }
}
