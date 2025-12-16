/**
 * Presigned URL DTO
 * 
 * Resposta contendo a URL pré-assinada para upload da foto de perfil no S3.
 */

export class PresignedUrlDto {
  presignedUrl: string;
  bucketName: string;
  objectKey: string;
  expiresIn: number; // em segundos
}
