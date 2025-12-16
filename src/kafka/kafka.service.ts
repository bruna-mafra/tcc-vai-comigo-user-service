/**
 * Kafka Service
 * 
 * Serviço para publicar eventos em tópicos Kafka.
 * Implementa a comunicação assíncrona entre microsserviços.
 * 
 * Eventos publicados:
 * - user.created: Quando um novo usuário é criado
 * - user.updated: Quando dados do usuário são atualizados
 * 
 * Padrão Event-Driven:
 * - Desacopla microsserviços
 * - Permite escalabilidade horizontal
 * - Facilita auditoria de eventos
 * - Implementa compensating transactions em sagas distribuídas
 */

import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Kafka, Producer } from 'kafkajs';
import { Logger } from '@nestjs/common';

export interface UserCreatedEvent {
  userId: string;
  email: string;
  name: string;
  createdAt: Date;
}

export interface UserUpdatedEvent {
  userId: string;
  email: string;
  name: string;
  updatedAt: Date;
}

@Injectable()
export class KafkaService implements OnModuleInit {
  private kafka: Kafka;
  private producer: Producer;
  private readonly logger = new Logger(KafkaService.name);

  constructor(private configService: ConfigService) {
    // Inicializa o cliente Kafka com brokers configurados
    this.kafka = new Kafka({
      clientId: this.configService.get<string>('SERVICE_NAME', 'user-service'),
      brokers: this.configService
        .get<string>('KAFKA_BROKERS', 'localhost:9092')
        .split(','),
      retry: {
        initialRetryTime: 100,
        retries: 8,
        multiplier: 2,
      },
    });

    // Cria uma instância do produtor
    this.producer = this.kafka.producer({
      idempotent: true, // Garante que mensagens não sejam duplicadas
      maxInFlightRequests: 5,
      compression: 1, // GZIP compression
    });
  }

  /**
   * Inicializa a conexão com Kafka ao carregar o módulo
   */
  async onModuleInit(): Promise<void> {
    try {
      await this.producer.connect();
      this.logger.log('Kafka Producer connected successfully');
    } catch (error) {
      this.logger.error('Failed to connect Kafka Producer', error);
      throw error;
    }
  }

  /**
   * Publica evento de criação de usuário
   * @param event - Dados do evento
   */
  async publishUserCreated(event: UserCreatedEvent): Promise<void> {
    try {
      await this.producer.send({
        topic: 'user.created',
        messages: [
          {
            key: event.userId,
            value: JSON.stringify(event),
            timestamp: Date.now().toString(),
          },
        ],
      });
      this.logger.debug(`Published user.created event for user ${event.userId}`);
    } catch (error) {
      this.logger.error('Error publishing user.created event', error);
      throw error;
    }
  }

  /**
   * Publica evento de atualização de usuário
   * @param event - Dados do evento
   */
  async publishUserUpdated(event: UserUpdatedEvent): Promise<void> {
    try {
      await this.producer.send({
        topic: 'user.updated',
        messages: [
          {
            key: event.userId,
            value: JSON.stringify(event),
            timestamp: Date.now().toString(),
          },
        ],
      });
      this.logger.debug(`Published user.updated event for user ${event.userId}`);
    } catch (error) {
      this.logger.error('Error publishing user.updated event', error);
      throw error;
    }
  }

  /**
   * Desconecta o produtor (chamado quando o módulo é destruído)
   */
  async disconnect(): Promise<void> {
    try {
      await this.producer.disconnect();
      this.logger.log('Kafka Producer disconnected');
    } catch (error) {
      this.logger.error('Error disconnecting Kafka Producer', error);
    }
  }
}
