import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  root() {
    return {
      service: 'خادم رحال - نظام OTP عبر واتساب',
      status: 'شغّال ✅',
      endpoints: ['/whatsapp/status', '/whatsapp/qr', '/otp/send', '/otp/verify'],
    };
  }
}
