import { IsArray, IsNumber, IsOptional, IsString } from 'class-validator';

export class ProductDto {
  @IsString()
  category: string;

  @IsString()
  name: string;

  @IsString()
  desc: string;

  @IsNumber()
  price: number;

  @IsString()
  unit: string;

  @IsString()
  emoji: string;

  @IsArray()
  @IsString({ each: true })
  tags: string[];

  // اسم المورد وتاريخ آخر فحص جودة — اختياريان، يظهران بصفحة تفاصيل المنتج على الموقع
  @IsOptional()
  @IsString()
  supplier?: string;

  @IsOptional()
  @IsString()
  qcDate?: string;
}
