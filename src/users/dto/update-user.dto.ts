/**
 * Update User DTO
 * 
 * Data Transfer Object para atualizar dados do perfil do usuário.
 * Todos os campos são opcionais para permitir atualizações parciais.
 */

import { IsEmail, IsString, MinLength, ValidateNested, IsPhoneNumber, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

class UpdateAddressDto {
  @IsOptional()
  @IsString()
  street?: string;

  @IsOptional()
  @IsString()
  number?: string;

  @IsOptional()
  @IsString()
  complement?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  state?: string;

  @IsOptional()
  @IsString()
  zipCode?: string;
}

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @MinLength(3)
  name?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsPhoneNumber('BR')
  phone?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => UpdateAddressDto)
  address?: UpdateAddressDto;
}
