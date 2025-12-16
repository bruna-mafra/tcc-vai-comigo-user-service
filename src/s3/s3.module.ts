/**
 * S3 Module
 * 
 * Módulo que fornece o serviço S3 para upload de imagens de perfil.
 */

import { Module } from '@nestjs/common';
import { S3Service } from './s3.service';

@Module({
  providers: [S3Service],
  exports: [S3Service],
})
export class S3Module {}
