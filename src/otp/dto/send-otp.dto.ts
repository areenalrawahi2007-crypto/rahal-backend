import { IsString, Matches } from 'class-validator';

export class SendOtpDto {
  @IsString()
  @Matches(/^\+?\d{8,15}$/, { message: 'رقم الجوال غير صحيح' })
  phone: string;
}
