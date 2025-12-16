/**
 * NestJS Configuration - TypeORM
 * 
 * Arquivo de configuração do TypeORM para migrations.
 * Pode ser usado com: typeorm migration:generate, typeorm migration:run, etc.
 */

import { User } from '../src/users/entities';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5432'),
  username: process.env.DATABASE_USER || 'user',
  password: process.env.DATABASE_PASSWORD || 'password',
  database: process.env.DATABASE_NAME || 'vai_comigo_users',
  entities: [User],
  migrations: ['src/migrations/*.ts'],
  synchronize: false,
  logging: true,
});
