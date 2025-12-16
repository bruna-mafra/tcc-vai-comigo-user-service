/**
 * Users Controller
 * 
 * Controller para gerenciar usuários.
 * Endpoints:
 * - POST /users - Criar novo usuário (público)
 * - GET /users/me - Obter dados do usuário autenticado (requer JWT)
 * - PATCH /users/me - Atualizar perfil do usuário (requer JWT)
 * - POST /users/me/profile-image - Gerar presigned URL para upload (requer JWT)
 */

import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  UseGuards,
  Logger,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto, UpdateUserDto, UserResponseDto, PresignedUrlDto } from './dto';
import { JwtGuard, UserParam, JwtPayload } from '../common';
import { S3Service } from '../s3/s3.service';

@Controller('users')
export class UsersController {
  private readonly logger = new Logger(UsersController.name);

  constructor(
    private usersService: UsersService,
    private s3Service: S3Service,
  ) {}

  /**
   * Cria um novo usuário na plataforma
   * @param createUserDto - Dados do novo usuário
   * @returns Usuário criado
   *
   * @example
   * POST /users
   * {
   *   "name": "João Silva",
   *   "email": "joao@university.edu.br",
   *   "password": "SecurePassword123!",
   *   "phone": "(11) 98765-4321",
   *   "address": {
   *     "street": "Rua Principal",
   *     "number": "123",
   *     "city": "São Paulo",
   *     "state": "SP",
   *     "zipCode": "01234-567"
   *   }
   * }
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createUserDto: CreateUserDto): Promise<UserResponseDto> {
    this.logger.debug(`Creating new user with email: ${createUserDto.email}`);
    return this.usersService.create(createUserDto);
  }

  /**
   * Retorna os dados do usuário autenticado
   * @param user - Payload JWT decodificado (injetado pelo @UserParam)
   * @returns Dados do usuário
   *
   * Requer autenticação JWT no header:
   * Authorization: Bearer <token>
   *
   * @example
   * GET /users/me
   * Header: Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   */
  @Get('me')
  @UseGuards(JwtGuard)
  async getProfile(@UserParam() user: JwtPayload): Promise<UserResponseDto> {
    this.logger.debug(`Fetching profile for user: ${user.sub}`);
    return this.usersService.findById(user.sub);
  }

  /**
   * Atualiza os dados do perfil do usuário autenticado
   * @param updateUserDto - Dados a atualizar
   * @param user - Payload JWT decodificado
   * @returns Usuário atualizado
   *
   * Requer autenticação JWT.
   * Todos os campos são opcionais - são atualizados apenas os campos fornecidos.
   *
   * @example
   * PATCH /users/me
   * Header: Authorization: Bearer <token>
   * {
   *   "name": "João Silva Santos",
   *   "phone": "(11) 99999-9999"
   * }
   */
  @Patch('me')
  @UseGuards(JwtGuard)
  async updateProfile(
    @Body() updateUserDto: UpdateUserDto,
    @UserParam() user: JwtPayload,
  ): Promise<UserResponseDto> {
    this.logger.debug(`Updating profile for user: ${user.sub}`);
    return this.usersService.update(user.sub, updateUserDto);
  }

  /**
   * Gera uma URL pré-assinada para upload de foto de perfil no S3
   * @param user - Payload JWT decodificado
   * @param body - Contém o tipo MIME do arquivo
   * @returns PresignedUrlDto com URL para upload
   *
   * A URL é válida apenas para o tempo especificado em AWS_S3_PRESIGNED_URL_EXPIRY.
   * O cliente faz upload diretamente para S3 usando esta URL (PUT request).
   *
   * Tipos MIME aceitos:
   * - image/jpeg
   * - image/png
   * - image/webp
   *
   * @example
   * POST /users/me/profile-image
   * Header: Authorization: Bearer <token>
   * {
   *   "fileType": "image/jpeg"
   * }
   *
   * Response:
   * {
   *   "presignedUrl": "https://vai-comigo-profiles.s3.amazonaws.com/...",
   *   "bucketName": "vai-comigo-profiles",
   *   "objectKey": "users/user-id/uuid.jpg",
   *   "expiresIn": 3600
   * }
   */
  @Post('me/profile-image')
  @UseGuards(JwtGuard)
  @HttpCode(HttpStatus.OK)
  async generateProfileImagePresignedUrl(
    @UserParam() user: JwtPayload,
    @Body() body: { fileType: string },
  ): Promise<PresignedUrlDto> {
    this.logger.debug(
      `Generating presigned URL for user ${user.sub} with fileType: ${body.fileType}`,
    );
    return this.s3Service.generatePresignedUrl(user.sub, body.fileType);
  }
}
