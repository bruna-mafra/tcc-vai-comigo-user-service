/**
 * Login DTO
 * 
 * Data Transfer Object para autenticação de usuário.
 * Contém apenas e-mail e senha para validação.
 */

import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @IsEmail({}, { message: 'E-mail inválido' })
  @IsNotEmpty()
  email: string;

  @IsNotEmpty({ message: 'Senha é obrigatória' })
  @IsString()
  password: string;
}
