import { IsNumber, IsObject, IsOptional } from 'class-validator';

export class UpdateWidgetInstanceDto {
  @IsObject()
  @IsOptional()
  config?: Record<string, any>;

  @IsNumber()
  @IsOptional()
  refreshRate?: number;
}
