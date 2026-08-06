import { BadRequestException, Body, Controller, Get, Post } from '@nestjs/common';
import { OtpService } from './otp.service';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { UsersService } from '../users/users.service';
import { AuthService } from '../auth/auth.service';

// نقطتان يستخدمهما موقع رحال مباشرة عند التسجيل أو تسجيل الدخول.
@Controller('otp')
export class OtpController {
  constructor(
    private readonly otpService: OtpService,
    private readonly usersService: UsersService,
    private readonly authService: AuthService,
  ) {}

  // إحصائيات بسيطة — تستخدمها لوحة إدارة موقع رحال.
  @Get('stats')
  getStats() {
    return this.otpService.getStats();
  }

  @Post('send')
  async send(@Body() dto: SendOtpDto) {
    try {
      const result = await this.otpService.sendOtp(dto.phone);
      return { sent: true, ...result };
    } catch (err) {
      throw new BadRequestException((err as Error).message);
    }
  }

  // بعد نجاح التحقق: نبحث عن حساب حقيقي بنفس رقم الجوال أو نسوي واحد جديد، ونرجّع رمز دخول (JWT).
  // هذا يفرق عن السلوك القديم اللي كان يرجّع {verified:true} بس بدون أي حساب فعلي على السيرفر.
  @Post('verify')
  async verify(@Body() dto: VerifyOtpDto) {
    const result = this.otpService.verifyOtp(dto.phone, dto.code);
    if (!result.success) {
      throw new BadRequestException(result.reason);
    }
    const user = await this.usersService.findOrCreateByPhone(dto.phone, dto.name);
    const token = this.authService.issueToken(user);
    return {
      verified: true,
      token,
      user: { id: user.id, name: user.name, phone: user.phone, role: user.role },
    };
  }
}
