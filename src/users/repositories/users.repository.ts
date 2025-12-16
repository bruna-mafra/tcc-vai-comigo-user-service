/**
 * Users Repository
 * 
 * Implementa o padrão Repository para abstrair a lógica de acesso aos dados.
 * Fornece métodos de busca, criação e atualização de usuários.
 * 
 * Padrão Repository:
 * - Centraliza queries de banco de dados
 * - Facilita testes (mock de repositório)
 * - Desacopla a lógica de negócio do banco de dados
 * - Reutiliza queries em múltiplos serviços
 */

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities';

@Injectable()
export class UsersRepository {
  constructor(
    @InjectRepository(User)
    private readonly repository: Repository<User>,
  ) {}

  /**
   * Cria um novo usuário no banco de dados
   * @param userData - Dados do usuário a ser criado
   * @returns Usuário criado
   */
  async create(userData: Partial<User>): Promise<User> {
    const user = this.repository.create(userData);
    return this.repository.save(user);
  }

  /**
   * Busca um usuário por seu ID
   * @param id - UUID do usuário
   * @returns Usuário encontrado ou undefined
   */
  async findById(id: string): Promise<User | null> {
    return this.repository.findOne({ where: { id } });
  }

  /**
   * Busca um usuário por e-mail
   * @param email - E-mail do usuário
   * @returns Usuário encontrado ou undefined
   */
  async findByEmail(email: string): Promise<User | null> {
    return this.repository.findOne({ where: { email } });
  }

  /**
   * Busca um usuário por telefone
   * @param phone - Telefone do usuário
   * @returns Usuário encontrado ou undefined
   */
  async findByPhone(phone: string): Promise<User | null> {
    return this.repository.findOne({ where: { phone } });
  }

  /**
   * Atualiza os dados de um usuário
   * @param id - UUID do usuário
   * @param updateData - Dados a serem atualizados
   * @returns Usuário atualizado
   */
  async update(id: string, updateData: Partial<User>): Promise<User> {
    await this.repository.update(id, updateData);
    return this.repository.findOne({ where: { id } });
  }

  /**
   * Deleta um usuário (soft delete - apenas marca como inativo)
   * @param id - UUID do usuário
   */
  async delete(id: string): Promise<void> {
    await this.repository.update(id, { isActive: false });
  }

  /**
   * Lista todos os usuários ativos
   * @param skip - Número de registros a pular (paginação)
   * @param take - Número de registros a retornar
   * @returns Array de usuários
   */
  async findAll(skip: number = 0, take: number = 10): Promise<User[]> {
    return this.repository.find({
      where: { isActive: true },
      skip,
      take,
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Verifica se um e-mail já está cadastrado
   * @param email - E-mail a verificar
   * @returns true se e-mail existe
   */
  async emailExists(email: string): Promise<boolean> {
    const count = await this.repository.count({ where: { email } });
    return count > 0;
  }

  /**
   * Verifica se um telefone já está cadastrado
   * @param phone - Telefone a verificar
   * @returns true se telefone existe
   */
  async phoneExists(phone: string): Promise<boolean> {
    const count = await this.repository.count({ where: { phone } });
    return count > 0;
  }
}
