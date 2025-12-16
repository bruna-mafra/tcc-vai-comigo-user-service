/**
 * User Response DTO
 * 
 * Representa a resposta do usuário ao cliente.
 * NÃO inclui a senha (nunca expor hash de senha)
 */

export class UserResponseDto {
  id: string;
  name: string;
  email: string;
  phone: string;
  profileImageUrl?: string;
  address: {
    street: string;
    number: string;
    complement?: string;
    city: string;
    state: string;
    zipCode: string;
  };
  createdAt: Date;
  updatedAt: Date;
}
