import { IsString, IsBoolean, IsOptional } from 'class-validator';

export class CreateServiceDto {
    @IsString()
    name: string;

    @IsString()
    displayName: string;

    @IsString()
    type: string;

    @IsBoolean()
    @IsOptional()
    requireAuth?: boolean;

    @IsString()
    authType?: string;

    @IsString()
    apiBaseUrl?: string;
}