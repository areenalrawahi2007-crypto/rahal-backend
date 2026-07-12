import { IsArray, IsNumber, IsString } from 'class-validator';

export class SupplierDto {
  @IsString()
  name: string;

  @IsString()
  category: string;

  @IsString()
  initials: string;

  @IsNumber()
  rating: number;

  @IsString()
  city: string;

  @IsArray()
  @IsString({ each: true })
  tags: string[];
}
