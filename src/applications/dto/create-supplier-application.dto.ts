import { Equals, IsBoolean, IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';

export class CreateSupplierApplicationDto {
  @IsString()
  @IsNotEmpty({ message: 'اسم المتجر مطلوب' })
  shopName: string;

  @IsString()
  @IsNotEmpty({ message: 'اسم المسؤول مطلوب' })
  contactName: string;

  @IsString()
  @Matches(/^\+?\d{8,15}$/, { message: 'رقم الجوال غير صحيح' })
  phone: string;

  @IsString()
  @IsNotEmpty({ message: 'التصنيف مطلوب' })
  categoryId: string;

  @IsString()
  @IsNotEmpty({ message: 'المدينة مطلوبة' })
  city: string;

  @IsOptional()
  @IsString()
  notes?: string;

  // لازم يوافق صراحة على اتفاقية الانضمام قبل ما يُقبل الطلب
  @IsBoolean()
  @Equals(true, { message: 'لازم توافق على اتفاقية الانضمام أولاً' })
  agreementAccepted: boolean;
}
