import { IsOptional, IsString, Length, Matches } from 'class-validator';

export class VerifyOtpDto {
  @IsString()
  @Matches(/^\+?\d{8,15}$/, { message: 'رقم الجوال غير صحيح' })
  phone: string;

  @IsString()
  @Length(6, 6, { message: 'الكود لازم يكون 6 أرقام' })
  code: string;

  // اسم العميل المُدخل بخطوة التسجيل الأولى — يُحفظ على الحساب أول مرة بس
  @IsOptional()
  @IsString()
  name?: string;
}
