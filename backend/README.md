# 🎯 Leilão - Backend API

Backend da aplicação de leilões construído com **Express**, **PostgreSQL**, **JWT** e integração com **Firebase Cloud Messaging**.

## 📋 Pré-requisitos

- Node.js 18+
- PostgreSQL 14+
- npm ou yarn

## 🚀 Setup Rápido

### 1. Instalar Dependências

```bash
cd backend
npm install
```

### 2. Configurar Banco de Dados

#### Opção A: PostgreSQL Local

```bash
# Instalar PostgreSQL (Windows: https://www.postgresql.org/download/windows/)
# MacOS: brew install postgresql
# Linux: sudo apt-get install postgresql

# Iniciar serviço PostgreSQL
pg_ctl start  # Windows
brew services start postgresql  # macOS
sudo systemctl start postgresql  # Linux

# Criar database e usuário
psql -U postgres
```

Dentro do PostgreSQL:
```sql
CREATE USER leilao_user WITH PASSWORD '1234';
ALTER USER leilao_user CREATEDB;
```

#### Opção B: Docker (Recomendado)

```bash
# Criar arquivo docker-compose.yml na raiz do projeto
docker-compose up -d postgres

# Verificar se está rodando
docker ps
```

### 3. Executar Migrações

```bash
# Opção 1: Executar script SQL diretamente
psql -U postgres -d leilao_db -a -f database.sql

# Opção 2: Conectar ao PostgreSQL e copiar o conteúdo de database.sql
psql -U postgres
\c leilao_db
-- Cole o conteúdo do arquivo database.sql aqui
```

### 4. Configurar Variáveis de Ambiente

Copiar `.env.example` para `.env`:

```bash
cp .env.example .env
```

Editar `.env` com suas configurações:

```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=leilao_db
DATABASE_USER=postgres
DATABASE_PASSWORD=1234

PORT=3000
NODE_ENV=development

JWT_SECRET=sua_chave_secreta_muito_longa_min_32_caracteres_aqui_2024
JWT_EXPIRATION=7d

# Firebase (Opcional)
FIREBASE_PROJECT_ID=leilao-8709f
FIREBASE_PRIVATE_KEY=
FIREBASE_CLIENT_EMAIL=

CORS_ORIGIN=*
```

### 5. Executar Servidor

```bash
# Desenvolvimento
npm run dev

# Produção
npm run build
npm start
```

O servidor será iniciado em `http://localhost:3000`

## 📚 Documentação de Endpoints

### Autenticação

#### POST `/auth/signup`
Criar novo usuário

**Request:**
```json
{
  "email": "user@example.com",
  "password": "Senha123@",
  "name": "João Silva",
  "phone": "(11) 99999-9999"
}
```

**Response:**
```json
{
  "message": "Usuário criado com sucesso",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "João Silva"
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### POST `/auth/login`
Fazer login

**Request:**
```json
{
  "email": "user@example.com",
  "password": "Senha123@"
}
```

**Response:**
```json
{
  "message": "Login realizado com sucesso",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "João Silva"
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### GET `/auth/me`
Obter dados do usuário autenticado

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

**Response:**
```json
{
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "João Silva",
    "phone": "(11) 99999-9999",
    "created_at": "2024-05-13T10:30:00Z"
  }
}
```

### Produtos

#### GET `/products`
Listar todos os produtos

**Query Params:**
- `limit` (opcional): Limite de resultados (padrão: 50)
- `offset` (opcional): Deslocamento para paginação (padrão: 0)

#### POST `/products`
Criar novo produto (requer autenticação)

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

**Request:**
```json
{
  "title": "iPhone 14 Pro",
  "description": "Excelente estado",
  "initialPrice": 3500.00,
  "expirationDate": "2024-06-13T18:00:00Z",
  "imageUrl": "https://..."
}
```

#### PUT `/products/:id`
Atualizar produto (requer autenticação)

#### DELETE `/products/:id`
Deletar produto (requer autenticação)

#### GET `/products/user/my-products`
Obter produtos do usuário autenticado

### Notificações (FCM)

#### POST `/notifications/send`
Enviar notificação (requer autenticação)

**Request:**
```json
{
  "title": "Novo lance recebido",
  "message": "Alguém fez um lance no seu produto",
  "productId": 1,
  "targetUsers": [2, 3, 4]
}
```

#### GET `/notifications`
Obter notificações do usuário

#### PUT `/notifications/:notificationId/read`
Marcar notificação como lida

## 🔧 Estrutura de Pastas

```
backend/
├── src/
│   ├── config/          # Configurações (database, firebase, jwt)
│   ├── controllers/     # Lógica de negócio
│   ├── middleware/      # Middlewares (autenticação, etc)
│   ├── models/          # Modelos de dados
│   ├── routes/          # Rotas da API
│   ├── utils/           # Utilitários
│   └── server.ts        # Ponto de entrada
├── database.sql         # Script de criação do banco
├── package.json
├── tsconfig.json
└── .env.example
```

## 🔐 Autenticação JWT

Todos os endpoints protegidos requerem token JWT no header:

```
Authorization: Bearer {token}
```

O token é gerado no login/signup e expira em 7 dias (configurável).

## 🚨 Validações

### Senha Forte
Mínimo 8 caracteres com:
- ✅ Letra maiúscula
- ✅ Letra minúscula
- ✅ Número
- ✅ Caractere especial (@$!%*?&)

### Email
Validado como email único no banco de dados

## 🔔 Firebase Cloud Messaging

Para usar notificações FCM:

1. Baixar credenciais do Firebase Console
2. Copiar a chave privada para `.env`
3. Instalar `firebase-admin` (já incluído)
4. Usar endpoints de notificações

## 📦 Docker Compose

Arquivo `docker-compose.yml`:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: leilao_db
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

Iniciar: `docker-compose up -d postgres`

## 📝 Scripts Disponíveis

```bash
npm run dev        # Executar em desenvolvimento
npm run build      # Compilar TypeScript
npm start          # Executar versão compilada
npm run typecheck  # Verificar tipos TypeScript
```

## 🐛 Troubleshooting

### Erro de conexão ao PostgreSQL
- Verificar se PostgreSQL está rodando
- Verificar credenciais em `.env`
- Verificar porta 5432

### Token expirado
- Cliente recebe status 401
- AsyncStorage no frontend é limpo automaticamente
- Usuário é redirecionado para login

### Firebase não configurado
- Notificações são desabilitadas gracefully
- Sistema continua funcionando
- Mensagem de aviso aparece no console

## 📄 Licença

MIT
