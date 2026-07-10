import { BadRequestException, Body, Controller, Post } from '@nestjs/common';
import { OtpService } from './otp.service';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';

// نقطتان يستخدمهما موقع رحال مباشرة عند التسجيل أو تسجيل الدخول.
@Controller('otp')
export class OtpController {
  constructor(private readonly otpService: OtpService) {}

  @Post('send')
  async send(@Body() dto: SendOtpDto) {
    try {
      const result = await this.otpService.sendOtp(dto.phone);
      return { sent: true, ...result };
    } catch (err) {
      throw new BadRequestException((err as Error).message);
    }
  }

  @Post('verify')
  verify(@Body() dto: VerifyOtpDto) {
    const result = this.otpService.verifyOtp(dto.phone, dto.code);
    if (!result.success) {
      throw new BadRequestException(result.reason);
    }
    return { verified: true };
  }
}
