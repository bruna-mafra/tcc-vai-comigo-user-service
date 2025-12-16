/**
 * S3 Service
 * 
 * Serviço para interagir com Amazon S3.
 * Gera URLs pré-assinadas para upload seguro de fotos de perfil.
 * 
 * Abordagem com presigned URLs:
 * - Cliente faz upload diretamente para S3
 * - Não consome banda do servidor
 * - URL expira automaticamente
 * - Segurança através de credenciais AWS temporárias
 * - Idealmente usar SigV4 para máxima segurança
 */

import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as AWS from 'aws-sdk';
import { v4 as uuidv4 } from 'uuid';
import { PresignedUrlDto } from '../users/dto';

@Injectable()
export class S3Service {
  private s3: AWS.S3;
  private readonly logger = new Logger(S3Service.name);
  private readonly bucketName: string;
  private readonly expiresIn: number;

  constructor(private configService: ConfigService) {
    // Configuração do cliente S3
    this.s3 = new AWS.S3({
      accessKeyId: this.configService.get<string>('AWS_ACCESS_KEY_ID'),
      secretAccessKey: this.configService.get<string>('AWS_SECRET_ACCESS_KEY'),
      region: this.configService.get<string>('AWS_REGION', 'us-east-1'),
    });

    this.bucketName = this.configService.get<string>('AWS_S3_BUCKET', 'vai-comigo-profiles');
    this.expiresIn = this.configService.get<number>('AWS_S3_PRESIGNED_URL_EXPIRY', 3600);
  }

  /**
   * Gera uma URL pré-assinada para upload de foto de perfil
   * @param userId - ID do usuário
   * @param fileType - Tipo MIME do arquivo (ex: image/jpeg)
   * @returns PresignedUrlDto com URL e metadata
   */
  async generatePresignedUrl(userId: string, fileType: string): Promise<PresignedUrlDto> {
    // Validar tipo de arquivo - apenas imagens
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(fileType)) {
      throw new BadRequestException(
        `Tipo de arquivo não permitido. Use: ${allowedTypes.join(', ')}`,
      );
    }

    try {
      // Gera chave única para a imagem: users/{userId}/{uuid}.ext
      const fileExtension = this.getFileExtension(fileType);
      const objectKey = `users/${userId}/${uuidv4()}${fileExtension}`;

      // Parâmetros para URL pré-assinada
      const params = {
        Bucket: this.bucketName,
        Key: objectKey,
        ContentType: fileType,
        Expires: this.expiresIn,
        // Metadata adicional (opcional)
        Metadata: {
          userId,
          uploadedAt: new Date().toISOString(),
        },
      };

      // Gera a URL
      const presignedUrl = await this.s3.getSignedUrlPromise('putObject', params);

      this.logger.debug(`Generated presigned URL for user ${userId}`);

      return {
        presignedUrl,
        bucketName: this.bucketName,
        objectKey,
        expiresIn: this.expiresIn,
      };
    } catch (error) {
      this.logger.error(`Error generating presigned URL for user ${userId}`, error);
      throw new BadRequestException('Erro ao gerar URL para upload');
    }
  }

  /**
   * Constrói a URL pública da imagem no S3
   * @param objectKey - Chave do objeto no S3
   * @returns URL pública HTTP
   */
  buildPublicUrl(objectKey: string): string {
    return `https://${this.bucketName}.s3.amazonaws.com/${objectKey}`;
  }

  /**
   * Deleta uma foto de perfil do S3
   * @param objectKey - Chave do objeto a deletar
   */
  async deleteObject(objectKey: string): Promise<void> {
    try {
      await this.s3
        .deleteObject({
          Bucket: this.bucketName,
          Key: objectKey,
        })
        .promise();

      this.logger.debug(`Deleted object ${objectKey} from S3`);
    } catch (error) {
      this.logger.error(`Error deleting object ${objectKey}`, error);
      throw new BadRequestException('Erro ao deletar arquivo');
    }
  }

  /**
   * Extrai a extensão do arquivo baseado no tipo MIME
   * @param mimeType - Tipo MIME
   * @returns Extensão com ponto (ex: .jpg)
   */
  private getFileExtension(mimeType: string): string {
    const extensions = {
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
    };
    return extensions[mimeType] || '.jpg';
  }
}
