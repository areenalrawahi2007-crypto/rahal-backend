import { IsIn, IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';

// يوصل هذا كـ multipart/form-data (مرفق ملف الرخصة) فكل الحقول تصل كنصوص —
// نتحقق من agreementAccepted يدوياً بالكنترولر بدل تحويل نوع تلقائي غير مضمون.
export class CreatePartnerApplicationDto {
  @IsString()
  @IsNotEmpty({ message: 'اسم النشاط/الشركة مطلوب' })
  businessName: string;

  @IsString()
  @IsNotEmpty({ message: 'اسم المسؤول مطلوب' })
  contactName: string;

  @IsString()
  @Matches(/^\+?\d{8,15}$/, { message: 'رقم الجوال غير صحيح' })
  phone: string;

  @IsString()
  @IsIn(['diving', 'mountain-guide', 'tours', 'camping-guide', 'other'], {
    message: 'نوع النشاط غير معروف',
  })
  activityCategory: string;

  @IsOptional()
  @IsString()
  licenseNumberInput?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'صيغة تاريخ الانتهاء يجب أن تكون YYYY-MM-DD' })
  licenseExpiryInput?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsString()
  agreementAccepted: string;
}
