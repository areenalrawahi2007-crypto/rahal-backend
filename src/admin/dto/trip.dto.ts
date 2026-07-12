import { IsArray, IsNumber, IsString } from 'class-validator';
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
}
