import {
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateWidgetInstanceDto {
  @IsString()
  @IsNotEmpty()
  widgetId: string;

  @IsObject()
  config: Record<string, any>;

  @IsNumber()
  @IsOptional()
  refreshRate?: number;
}
