/**
 * Auth Service
 * 
 * Serviço de autenticação que gerencia a geração de tokens JWT.
 * Integra-se com UsersService para validar credenciais.
 */

import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { LoginDto, LoginResponseDto, UserResponseDto } from '../users/dto';
import { UsersService } from '../users/users.service';
import { JwtPayload } from '../common/jwt-payload.interface';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  /**
   * Realiza login do usuário
   * @param loginDto - Credenciais (e-mail e senha)
   * @returns Token JWT e dados do usuário
   */
  async login(loginDto: LoginDto): Promise<LoginResponseDto> {
    // Autenticar usuário (valida senha)
    const user = await this.usersService.authenticate(
      loginDto.email,
      loginDto.password,
    );

    // Gerar JWT
    const token = await this.generateJwt(user.id, user.email);

    // Buscar dados do usuário para retornar
    const userResponse = await this.usersService.findById(user.id);

    this.logger.log(`User logged in: ${user.id}`);

    return {
      access_token: token,
      token_type: 'Bearer',
      expires_in: this.configService.get<string>('JWT_EXPIRATION', '24h'),
      user: userResponse,
    };
  }

  /**
   * Valida um token JWT
   * @param token - Token a validar
   * @returns Payload decodificado
   */
  async validateToken(token: string): Promise<JwtPayload> {
    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token);
      return payload;
    } catch (error) {
      this.logger.error('Invalid token', error);
      throw error;
    }
  }

  /**
   * Gera um JWT para o usuário
   * @param userId - ID do usuário
   * @param email - E-mail do usuário
   * @returns Token JWT
   */
  private async generateJwt(userId: string, email: string): Promise<string> {
    const payload: JwtPayload = {
      sub: userId,
      email,
    };

    return this.jwtService.signAsync(payload);
  }
}
