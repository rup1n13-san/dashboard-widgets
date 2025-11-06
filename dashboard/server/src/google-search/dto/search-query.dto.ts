import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
} from 'class-validator';

export class SearchQueryDto {
  @IsString()
  @MinLength(1, { message: 'La requête de recherche ne peut pas être vide' })
  query: string;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  @Min(1)
  @Max(10)
  num?: number = 10;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  @Min(1)
  start?: number = 1;
}
