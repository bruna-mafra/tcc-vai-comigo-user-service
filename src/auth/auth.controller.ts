/**
 * Auth Controller
 * 
 * Controller para gerenciar autenticação.
 * Endpoints:
 * - POST /auth/login - Login de usuário
 */

import { Controller, Post, Body, Logger } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto, LoginResponseDto } from '../users/dto';

@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(private authService: AuthService) {}

  /**
   * Realiza login do usuário
   * @param loginDto - Credenciais (e-mail e senha)
   * @returns Token JWT e dados do usuário
   *
   * @example
   * POST /auth/login
   * {
   *   "email": "user@example.com",
   *   "password": "password123"
   * }
   *
   * Response:
   * {
   *   "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
   *   "token_type": "Bearer",
   *   "expires_in": "24h",
   *   "user": { ... }
   * }
   */
  @Post('login')
  async login(@Body() loginDto: LoginDto): Promise<LoginResponseDto> {
    this.logger.debug(`Login attempt for email: ${loginDto.email}`);
    return this.authService.login(loginDto);
  }
}
