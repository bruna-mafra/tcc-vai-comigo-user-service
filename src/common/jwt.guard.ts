/**
 * JWT Guard
 * 
 * Guard para proteger rotas que requerem autenticação JWT.
 * Valida o token JWT e injeta o payload no request.
 * 
 * Notas:
 * - O API Gateway valida o token, mas este guard oferece proteção adicional
 * - Valida permissões sensíveis no microsserviço
 * - Extrai informações do usuário para uso nos controllers/services
 */

import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { JwtPayload } from './jwt-payload.interface';

@Injectable()
export class JwtGuard implements CanActivate {
  private readonly logger = new Logger(JwtGuard.name);

  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();

    // Extrair token do header Authorization
    const token = this.extractTokenFromHeader(request);
    if (!token) {
      throw new UnauthorizedException('Token não fornecido');
    }

    try {
      // Verificar e decodificar o token
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token);

      // Injeta o payload decodificado no request para uso posterior
      request['user'] = payload;

      return true;
    } catch (error) {
      this.logger.warn(`JWT validation failed: ${error.message}`);
      throw new UnauthorizedException('Token inválido ou expirado');
    }
  }

  /**
   * Extrai o token do header Authorization
   * Espera formato: "Bearer <token>"
   */
  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
