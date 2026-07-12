import { IsArray, IsNumber, IsString } from 'class-validator';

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
}
