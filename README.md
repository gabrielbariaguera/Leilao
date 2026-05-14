# 🎯 Leilão - Aplicação Completa

Aplicação mobile de leilões com **React Native + Expo** (frontend) e **Express + PostgreSQL** (backend).

## 🏗️ Arquitetura

```
┌─────────────────────────┐
│   React Native (Expo)   │  ← Frontend
│  Axios + AsyncStorage   │
└────────────┬────────────┘
             │ HTTP/REST
┌────────────▼────────────┐
│   Express + Node.js     │  ← Backend
│   PostgreSQL            │
│   JWT + Firebase FCM    │
└─────────────────────────┘
```

## 📂 Estrutura do Projeto

```
Leilao/
├── src/                     # Frontend (React Native)
│   ├── screens/
│   ├── services/
│   ├── models/
│   ├── components/
│   └── utils/
├── backend/                 # Backend (Express)
│   ├── src/
│   ├── database.sql
│   ├── docker-compose.yml
│   └── README.md
├── REFACTORING_GUIDE.md     # Guia de refatoração
└── README.md                # Este arquivo
```

## 🚀 Quick Start

### Backend

```bash
# 1. Navegar para pasta backend
cd backend

# 2. Instalar dependências
npm install

# 3. Setup do PostgreSQL (Docker)
docker-compose up -d postgres

# 4. Configurar .env
cp .env.example .env

# 5. Iniciar servidor
npm run dev

# Servidor rodará em http://localhost:3000
```

### Frontend

```bash
# 1. Instalar dependências (na raiz)
npm install

# 2. Configurar API_BASE_URL em src/services/api.ts
# Mudar para seu IP local: 192.168.X.X:3000

# 3. Iniciar aplicação
npm start

# Pressionar 'i' (iOS), 'a' (Android) ou 'w' (Web)
```

## 🔧 Configuração de Variáveis

### Backend (.env)

```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=leilao_db
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres

PORT=3000
NODE_ENV=development

JWT_SECRET=sua_chave_secreta_muito_longa_2024
JWT_EXPIRATION=7d

FIREBASE_PROJECT_ID=leilao-8709f
FIREBASE_PRIVATE_KEY=
FIREBASE_CLIENT_EMAIL=

CORS_ORIGIN=*
```

### Frontend (src/services/api.ts)

```typescript
const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:3000';
```

No arquivo `.env`, defina `EXPO_PUBLIC_API_BASE_URL` com o IP da sua máquina na rede local. Assim você não precisa editar o código toda vez que trocar de rede ou usar um celular físico.

## 📚 Endpoints da API

### Autenticação
- `POST /auth/signup` - Criar conta
- `POST /auth/login` - Fazer login
- `GET /auth/me` - Obter dados do usuário

### Produtos
- `GET /products` - Listar produtos
- `GET /products/:id` - Obter um produto
- `POST /products` - Criar produto (autenticado)
- `PUT /products/:id` - Atualizar produto (autenticado)
- `DELETE /products/:id` - Deletar produto (autenticado)
- `GET /products/user/my-products` - Meus produtos (autenticado)

### Notificações
- `POST /notifications/send` - Enviar notificação
- `GET /notifications` - Listar notificações
- `PUT /notifications/:id/read` - Marcar como lida

## 🔐 Segurança

### Autenticação JWT
- Tokens salvos em `AsyncStorage`
- Expiram em 7 dias
- Enviados automaticamente via Axios

### Validações
- **Senha forte**: 8+ chars, maiúscula, minúscula, número, símbolo
- **Email único**: Verificado no banco
- **Autorização**: Usuário só acessa/edita seus dados

## 📱 Funcionalidades

✅ Autenticação com signup/login
✅ CRUD de produtos/leilões
✅ Notificações push (Firebase FCM)
✅ Máscara de celular
✅ Validação de data de expiração
✅ Histórico de notificações
✅ Tema responsivo

## 🗄️ Banco de Dados

### Tabelas

| Tabela | Descrição |
|--------|-----------|
| `users` | Usuários cadastrados |
| `products` | Produtos/Leilões |
| `bids` | Lances dos usuários |
| `device_tokens` | Tokens FCM |
| `notifications` | Histórico de notificações |

## 📡 Fluxo de Dados

### Login
```
1. Usuário insere email/senha
2. Frontend envia POST /auth/login
3. Backend valida e retorna JWT token
4. Frontend salva em AsyncStorage
5. Redirecionado para aplicação
```

### Criar Produto
```
1. Usuário preenche formulário
2. Frontend envia POST /products com token
3. Backend valida e salva no PostgreSQL
4. Retorna produto criado
5. Frontend atualiza lista
```

## 🐛 Troubleshooting

### Erro de conexão
- Verificar se backend está rodando
- Confirmar IP em `api.ts`
- Mesma rede WiFi

### PostgreSQL não inicia
- `docker-compose down`
- `docker-compose up -d postgres`

### Token inválido
- Fazer logout
- Limpar AsyncStorage
- Fazer login novamente

### Build errors
```bash
npm run reset-project  # Reset Expo
rm -rf node_modules    # Reinstalar tudo
npm install
npm start --clear      # Clear cache
```

## 📚 Documentação Detalhada

- [Backend README](backend/README.md) - Documentação completa do Express
- [REFACTORING_GUIDE.md](REFACTORING_GUIDE.md) - Detalhes da refatoração

## 🛠️ Scripts

### Backend
```bash
npm run dev        # Desenvolvimento
npm run build      # Build
npm start          # Produção
npm run typecheck  # Verificar tipos
```

### Frontend
```bash
npm start          # Iniciar Expo
npm run web        # Rodar no navegador
npm run android    # Android Emulator
npm run ios        # iOS Simulator
npm run lint       # ESLint
```

## 🔄 Padrão de Desenvolvimento

1. **Feature Branch**: `git checkout -b feature/nova-funcionalidade`
2. **Implementar**: Adicionar funcionalidade no backend e frontend
3. **Test**: Testar localmente
4. **Commit**: `git commit -m "feat: descrição"`
5. **Push**: `git push origin feature/nova-funcionalidade`

## 📦 Dependências Principais

### Frontend
- `react-native` - Framework mobile
- `expo` - Plataforma
- `axios` - HTTP client
- `@react-navigation` - Navegação
- `@react-native-async-storage/async-storage` - Storage

### Backend
- `express` - Framework web
- `pg` - PostgreSQL driver
- `jsonwebtoken` - JWT
- `bcryptjs` - Hash de senha
- `firebase-admin` - Firebase Cloud Messaging

## 📄 Licença

MIT

## 👤 Autor

Desenvolvido como projeto de refatoração com consumo de API.

---

**Status**: ✅ Refatoração completa (Firebase → Express + PostgreSQL)

Para mais informações, consulte a [documentação do backend](backend/README.md).

