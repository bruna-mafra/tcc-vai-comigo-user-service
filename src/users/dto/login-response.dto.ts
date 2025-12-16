/**
 * Login Response DTO
 * 
 * Resposta retornada após login bem-sucedido.
 * Inclui o token JWT para autenticação em requisições subsequentes.
 */

import { UserResponseDto } from './user-response.dto';

export class LoginResponseDto {
  access_token: string;
  token_type: string;
  expires_in: string;
  user: UserResponseDto;
}
