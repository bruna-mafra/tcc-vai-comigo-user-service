/**
 * Users Service
 * 
 * Lógica de negócio principal do User Service.
 * Responsável por:
 * - Criar usuários com hash de senha
 * - Autenticar usuários
 * - Atualizar perfis
 * - Publicar eventos no Kafka
 * - Validar regras de negócio
 * 
 * Padrão Service:
 * - Controllers delegam para Services
 * - Services implementam a lógica de negócio
 * - Services usam Repositories para dados
 */

import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { CreateUserDto, UpdateUserDto, UserResponseDto } from './dto';
import { UsersRepository } from './repositories';
import { KafkaService } from '../kafka/kafka.service';
import { User } from './entities';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly kafkaService: KafkaService,
  ) {}

  /**
   * Cria um novo usuário
   * @param createUserDto - Dados para criação
   * @returns Usuário criado (sem senha)
   */
  async create(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    // Validar se e-mail já existe
    const existingEmail = await this.usersRepository.emailExists(createUserDto.email);
    if (existingEmail) {
      throw new ConflictException('E-mail já cadastrado no sistema');
    }

    // Validar se telefone já existe
    const existingPhone = await this.usersRepository.phoneExists(createUserDto.phone);
    if (existingPhone) {
      throw new ConflictException('Telefone já cadastrado no sistema');
    }

    try {
      // Hash da senha com bcrypt (salt rounds = 10)
      // Salt rounds = 10 é o padrão recomendado (segurança vs performance)
      const passwordHash = await bcrypt.hash(createUserDto.password, 10);

      // Criar usuário no banco
      const user = await this.usersRepository.create({
        name: createUserDto.name,
        email: createUserDto.email,
        passwordHash,
        phone: createUserDto.phone,
        street: createUserDto.address.street,
        number: createUserDto.address.number,
        complement: createUserDto.address.complement,
        city: createUserDto.address.city,
        state: createUserDto.address.state,
        zipCode: createUserDto.address.zipCode,
        isActive: true,
      });

      // Publicar evento de usuário criado
      await this.kafkaService.publishUserCreated({
        userId: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
      });

      this.logger.log(`User created successfully: ${user.id}`);

      // Retornar usuário sem expor o hash da senha
      return this.mapToResponseDto(user);
    } catch (error) {
      this.logger.error('Error creating user', error);
      throw error;
    }
  }

  /**
   * Autentica um usuário com e-mail e senha
   * @param email - E-mail do usuário
   * @param password - Senha em plain text
   * @returns Usuário autenticado (sem senha)
   */
  async authenticate(email: string, password: string): Promise<User> {
    // Buscar usuário por e-mail
    const user = await this.usersRepository.findByEmail(email);
    if (!user) {
      // Não revelar se e-mail existe ou não (segurança)
      throw new UnauthorizedException('E-mail ou senha incorretos');
    }

    // Verificar se usuário está ativo
    if (!user.isActive) {
      throw new UnauthorizedException('Usuário inativo');
    }

    // Comparar senha com hash armazenado
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('E-mail ou senha incorretos');
    }

    this.logger.log(`User authenticated: ${user.id}`);
    return user;
  }

  /**
   * Busca um usuário por ID
   * @param id - ID do usuário
   * @returns Usuário encontrado
   */
  async findById(id: string): Promise<UserResponseDto> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    return this.mapToResponseDto(user);
  }

  /**
   * Atualiza dados do perfil do usuário
   * @param id - ID do usuário
   * @param updateUserDto - Dados a atualizar
   * @returns Usuário atualizado
   */
  async update(id: string, updateUserDto: UpdateUserDto): Promise<UserResponseDto> {
    // Verificar se usuário existe
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    // Validar se novo e-mail já está em uso (se está sendo atualizado)
    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const existingEmail = await this.usersRepository.emailExists(updateUserDto.email);
      if (existingEmail) {
        throw new ConflictException('E-mail já cadastrado no sistema');
      }
    }

    // Validar se novo telefone já está em uso (se está sendo atualizado)
    if (updateUserDto.phone && updateUserDto.phone !== user.phone) {
      const existingPhone = await this.usersRepository.phoneExists(updateUserDto.phone);
      if (existingPhone) {
        throw new ConflictException('Telefone já cadastrado no sistema');
      }
    }

    try {
      // Preparar dados para atualização
      const updateData: Partial<User> = {};

      if (updateUserDto.name) {
        updateData.name = updateUserDto.name;
      }

      if (updateUserDto.email) {
        updateData.email = updateUserDto.email;
      }

      if (updateUserDto.phone) {
        updateData.phone = updateUserDto.phone;
      }

      // Atualizar endereço se fornecido
      if (updateUserDto.address) {
        if (updateUserDto.address.street) {
          updateData.street = updateUserDto.address.street;
        }
        if (updateUserDto.address.number) {
          updateData.number = updateUserDto.address.number;
        }
        if (updateUserDto.address.complement !== undefined) {
          updateData.complement = updateUserDto.address.complement;
        }
        if (updateUserDto.address.city) {
          updateData.city = updateUserDto.address.city;
        }
        if (updateUserDto.address.state) {
          updateData.state = updateUserDto.address.state;
        }
        if (updateUserDto.address.zipCode) {
          updateData.zipCode = updateUserDto.address.zipCode;
        }
      }

      // Se não houver dados para atualizar
      if (Object.keys(updateData).length === 0) {
        return this.mapToResponseDto(user);
      }

      // Atualizar no banco
      const updatedUser = await this.usersRepository.update(id, updateData);

      // Publicar evento de usuário atualizado
      await this.kafkaService.publishUserUpdated({
        userId: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        updatedAt: updatedUser.updatedAt,
      });

      this.logger.log(`User updated: ${id}`);

      return this.mapToResponseDto(updatedUser);
    } catch (error) {
      this.logger.error('Error updating user', error);
      throw error;
    }
  }

  /**
   * Atualiza a URL da foto de perfil
   * @param id - ID do usuário
   * @param profileImageUrl - URL pública da imagem no S3
   */
  async updateProfileImage(id: string, profileImageUrl: string): Promise<void> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    await this.usersRepository.update(id, { profileImageUrl });
    this.logger.log(`Profile image updated for user ${id}`);
  }

  /**
   * Mapeia entidade User para DTO de resposta (sem expor senha)
   * @param user - Entidade User
   * @returns UserResponseDto
   */
  private mapToResponseDto(user: User): UserResponseDto {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      profileImageUrl: user.profileImageUrl,
      address: {
        street: user.street,
        number: user.number,
        complement: user.complement,
        city: user.city,
        state: user.state,
        zipCode: user.zipCode,
      },
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
