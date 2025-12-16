/**
 * User Param Decorator
 * 
 * Decorador customizado para extrair informações do usuário autenticado
 * do request injeta pelo JwtGuard.
 * 
 * Uso: @UserParam() user: JwtPayload
 */

import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { JwtPayload } from './jwt-payload.interface';

export const UserParam = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): JwtPayload => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
