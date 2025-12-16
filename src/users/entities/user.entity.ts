/**
 * User Entity
 * 
 * Entidade que representa um usuário no banco de dados PostgreSQL.
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('users')
@Index(['email'], { unique: true })
@Index(['phone'])
export class User {
  // Identificador único - UUID para compatibilidade com microsserviços distribuídos
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Nome completo do usuário
  @Column({ type: 'varchar', length: 255 })
  name: string;

  // E-mail único - índice para busca rápida
  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  // Hash bcrypt da senha (NUNCA armazenar senha em plain text)
  @Column({ type: 'varchar', length: 255 })
  passwordHash: string;

  // Telefone para contato
  @Column({ type: 'varchar', length: 20 })
  phone: string;

  // Rua do endereço
  @Column({ type: 'varchar', length: 255 })
  street: string;

  // Número da rua
  @Column({ type: 'varchar', length: 20 })
  number: string;

  // Complemento do endereço (opcional)
  @Column({ type: 'varchar', length: 255, nullable: true })
  complement?: string;

  // Cidade
  @Column({ type: 'varchar', length: 100 })
  city: string;

  // Estado/UF
  @Column({ type: 'varchar', length: 2 })
  state: string;

  // CEP
  @Column({ type: 'varchar', length: 10 })
  zipCode: string;

  // URL da foto de perfil no S3 (apenas URL, não armazenar arquivo)
  @Column({ type: 'varchar', length: 500, nullable: true })
  profileImageUrl?: string;

  // Data de criação (auto-gerada pelo banco)
  @CreateDateColumn()
  createdAt: Date;

  // Data da última atualização
  @UpdateDateColumn()
  updatedAt: Date;

  // Indica se o usuário está ativo na plataforma
  @Column({ type: 'boolean', default: true })
  isActive: boolean;
}
