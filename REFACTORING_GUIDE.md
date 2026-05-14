# Documentação da refatoração para consumo de API

## Arquitetura Implementada

### Backend (Express + PostgreSQL)
- **Localização**: `./backend/`
- **Porta**: 3000 (configurável em `.env`)
- **Banco de Dados**: PostgreSQL com tabelas `users`, `products`, `bids`

### Endpoints Principais

#### Autenticação
- `POST /auth/signup` - Criar novo usuário
- `POST /auth/login` - Fazer login
- `GET /auth/me` - Obter dados do usuário autenticado

#### Produtos
- `GET /products` - Listar todos os produtos
- `GET /products/:id` - Obter detalhes de um produto
- `POST /products` - Criar novo produto (requer autenticação)
- `PUT /products/:id` - Atualizar produto (requer autenticação)
- `DELETE /products/:id` - Deletar produto (requer autenticação)
- `GET /products/user/my-products` - Obter produtos do usuário (requer autenticação)

### Frontend (React Native + Expo)
- **Axios Configuration**: `src/services/api.ts`
- **Auth Service**: `src/services/authService.ts`
- **Product Service**: `src/services/products_service.tsx`
- **Storage**: `src/utils/storage.ts` (AsyncStorage para tokens)

## Setup

### Backend
```bash
cd backend
npm install
# Criar arquivo .env com base em .env.example
npm run dev
```

### Frontend
```bash
npm install
# Atualizar EXPO_PUBLIC_API_BASE_URL em src/services/api.ts com o IP local
npm start
```

## Mudanças Principais

1. **Firebase → PostgreSQL**: Migração completa do banco de dados
2. **Firebase Auth → JWT**: Autenticação agora via tokens JWT
3. **Axios para API**: Todas as requisições agora passam por Axios
4. **Interceptadores**: Token é automaticamente adicionado nas requisições
5. **AsyncStorage**: Tokens são salvos no dispositivo do usuário

## Variáveis de Ambiente

### Backend (.env)
- `DATABASE_HOST`: Host do PostgreSQL
- `DATABASE_PORT`: Porta (default: 5432)
- `DATABASE_NAME`: Nome do banco
- `DATABASE_USER`: Usuário
- `DATABASE_PASSWORD`: Senha
- `PORT`: Porta do servidor (default: 3000)
- `JWT_SECRET`: Chave secreta para JWT (mínimo 32 caracteres)
- `JWT_EXPIRATION`: Expiração do token (default: 7d)

### Frontend
- `EXPO_PUBLIC_API_BASE_URL`: URL base da API (deve ser o IP local para teste)

## Próximas Etapas

1. Instalar PostgreSQL localmente ou em um servidor
2. Configurar variáveis de ambiente
3. Executar migrações do banco de dados (já criadas automaticamente)
4. Instalar dependências do backend
5. Instalar dependências do frontend
6. Testar endpoints com Postman ou Insomnia
7. Integrar Firebase Cloud Messaging (FCM) para notificações
