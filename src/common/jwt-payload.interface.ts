/**
 * JWT Payload Interface
 * 
 * Define a estrutura do payload do JWT que será incluído no token.
 */

export interface JwtPayload {
  sub: string; // Subject (user ID)
  email: string;
  iat?: number; // Issued at
  exp?: number; // Expiration
}
