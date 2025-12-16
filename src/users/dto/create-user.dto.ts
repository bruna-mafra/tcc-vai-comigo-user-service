/**
 * Create User DTO
 * 
 * Data Transfer Object para criar um novo usuário no sistema.
 * Valida todos os campos obrigatórios para o cadastro.
 * 
 * @example
 * {
 *   "name": "João Silva",
 *   "email": "joao@university.edu.br",
 *   "password": "SecurePassword123!",
 *   "phone": "(11) 98765-4321",
 *   "address": {
 *     "street": "Rua Principal",
 *     "number": "123",
 *     "complement": "Apt 45",
 *     "city": "São Paulo",
 *     "state": "SP",
 *     "zipCode": "01234-567"
 *   }
 * }
 */

import { IsEmail, IsNotEmpty, IsString, MinLength, ValidateNested, IsPhoneNumber, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

class AddressDto {
  @IsNotEmpty()
  @IsString()
  street: string;

  @IsNotEmpty()
  @IsString()
  number: string;

  @IsOptional()
  @IsString()
  complement?: string;

  @IsNotEmpty()
  @IsString()
  city: string;

  @IsNotEmpty()
  @IsString()
  state: string;

  @IsNotEmpty()
  @IsString()
  zipCode: string;
}

export class CreateUserDto {
  @IsNotEmpty({ message: 'Nome é obrigatório' })
  @IsString()
  @MinLength(3, { message: 'Nome deve ter pelo menos 3 caracteres' })
  name: string;

  @IsEmail({}, { message: 'E-mail inválido' })
  @IsNotEmpty()
  email: string;

  @IsNotEmpty({ message: 'Senha é obrigatória' })
  @IsString()
  @MinLength(8, { message: 'Senha deve ter pelo menos 8 caracteres' })
  password: string;

  @IsNotEmpty()
  @IsPhoneNumber('BR', { message: 'Telefone inválido para Brasil' })
  phone: string;

  @IsNotEmpty()
  @ValidateNested()
  @Type(() => AddressDto)
  address: AddressDto;
}
