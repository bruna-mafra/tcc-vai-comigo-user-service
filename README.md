# Vai Comigo - User Service

## Visão Geral

O User Service é responsável pelo gerenciamento dos usuários da plataforma: cadastro, autenticação, perfil, endereço e foto de perfil. Opera como um microsserviço autônomo em uma arquitetura maior de microsserviços, comunicando-se de forma assíncrona via Kafka e armazenando arquivos de mídia no Amazon S3.

Principais responsabilidades:
- Cadastro de usuários com validação e hash de senha
- Autenticação (emissão de JWT)
- Consulta e atualização de perfil
- Geração de URLs pré-assinadas para upload no S3
- Publicação de eventos (user.created, user.updated) no Kafka

## Arquitetura

O **User Service** opera como um microsserviço centralizado dentro de uma arquitetura de microsserviços maior. Recebe requisições do **API Gateway** (que valida autenticação, aplica rate-limiting e políticas de segurança), executa lógica de negócio (autenticação, CRUD de usuários, geração de URLs pré-assinadas), persiste dados em **PostgreSQL**, publica eventos em **Kafka** para desacoplamento, e integra com **AWS S3** para armazenamento de imagens.

![Arquitetura do User Service](./docs/architecture.png)

## Execução em Kubernetes (EKS) — visão operacional

Este serviço foi projetado para rodar em clusters Kubernetes gerenciados (ex.: Amazon EKS) dentro de um namespace dedicado. Abaixo estão pontos arquiteturais e operacionais importantes:

- Namespace: execute o serviço isolado em um namespace (ex.: `vai-comigo`) para separar recursos e políticas de RBAC.
- Deployments/ReplicaSets: utilize `Deployment` para controlar réplicas e permitir rolling updates sem downtime.
- Service / Ingress: exponha o serviço internamente via `Service` (`ClusterIP`) e roteie tráfego público através do ALB/Ingress controller configurado no nível do cluster ou API Gateway.
- ConfigMaps & Secrets: armazene configurações não secretas em `ConfigMap` e segredos (JWT secret, credenciais AWS, string de conexão DB) em `Secret` ou integrados com AWS Secrets Manager/IAM via IRSA.
- IAM & Segurança: use IAM Roles for Service Accounts (IRSA) para conceder permissões fines-grained ao pod (ex.: acesso ao S3, publicar em MSK/AWS MSK ou Secrets Manager) sem embedar credenciais.
- Autoscaling: configure `HorizontalPodAutoscaler` para escalar com base em CPU/latência; defina `requests`/`limits` de CPU/memory adequados.
- Health checks: implemente `readinessProbe` e `livenessProbe` para garantir deploys seguros e reinicializações controladas.
- Rolling updates & PDB: use `rollingUpdate` strategy e `PodDisruptionBudget` para garantir disponibilidade durante manutenção.
- Observabilidade: integre logs e métricas (Prometheus, OpenTelemetry, CloudWatch) e traces (Jaeger) para monitoramento e troubleshooting.
- Persistência e Conexões: o serviço mantém conexões com PostgreSQL (externo ou via RDS/Aurora). Garanta políticas de reconexão e sizing de pool (TypeORM DataSource). Evite volumes persistentes para o serviço (profile images vão para S3).

Observação: EKS adiciona camadas de integração com AWS (ALB/ingress controller, IAM, CloudWatch, MSK). Use práticas de segurança da AWS e minimize permissões aplicando o princípio do menor privilégio.

## 🔐 Considerações de Segurança (resumo)

- Senhas: hash com bcrypt (salt rounds configuráveis) — hash nunca é retornado via API.
- JWT: token stateless assinado (secret/algoritmo configuráveis). API Gateway faz validação primária; o serviço realiza validações adicionais de autorização.
- S3: apenas URLs pré-assinadas para uploads; validação de MIME types no backend.
- Proteções adicionais: validação de input via `class-validator`, tratamento consistente de erros via filtros, uso de queries parametrizadas pelo TypeORM.

## 🛠️ Decisões Técnicas

- ORM: TypeORM — adotado por sua integração direta com NestJS, migrations e flexibilidade de query builder.
- Autenticação: JWT por ser stateless e adequado a cenários de microsserviços.
- Uploads de mídia: presigned URLs para evitar que o serviço central faça o proxy dos arquivos.
- Mensageria: Kafka para comunicação assíncrona e desacoplada entre serviços.

## 📚 Referências

- NestJS — https://docs.nestjs.com/
- TypeORM — https://typeorm.io/
- KafkaJS — https://kafka.js.org/
- AWS SDK / S3 — https://docs.aws.amazon.com/sdk-for-javascript/
- Docker — https://docs.docker.com/
- Docker Compose — https://docs.docker.com/compose/
 - Kubernetes — https://kubernetes.io/
 - Amazon EKS — https://docs.aws.amazon.com/eks/

