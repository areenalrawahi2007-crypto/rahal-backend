import { IsArray, IsNumber, IsOptional, IsString } from 'class-validator';
import { TripItem } from '../data-store.types';

export class TripDto {
  @IsString()
  name: string;

  @IsNumber()
  days: number;

  @IsString()
  emoji: string;

  @IsString()
  desc: string;

  @IsArray()
  items: TripItem[];

  // تقييم موثّق للحقيبة — اختياري، يظهر بشارة النجوم بصفحة الحقائب
  @IsOptional()
  @IsNumber()
  rating?: number;

  @IsOptional()
  @IsNumber()
  reviewCount?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  reviews?: string[];
}
