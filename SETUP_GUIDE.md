# 📋 Guia de Setup Completo

## Pré-requisitos

- ✅ Node.js 18+
- ✅ PostgreSQL 14+ (ou Docker)
- ✅ Git
- ✅ Postman (opcional, para testar API)

## 🖥️ Instalação do PostgreSQL

### Windows

1. Baixar instalador: https://www.postgresql.org/download/windows/
2. Executar instalador
3. Durante instalação:
   - Usuário: `postgres`
   - Senha: `postgres` (ou escolha sua)
   - Porta: `5432`
4. Finalizar instalação
5. Adicionar PostgreSQL ao PATH (Windows faz automaticamente)

### macOS

```bash
brew install postgresql
brew services start postgresql
```

### Linux (Ubuntu)

```bash
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql
```

### Docker (Recomendado)

```bash
cd backend
docker-compose up -d postgres
```

## 🚀 Setup do Backend

### 1. Clonar/Abrir Projeto

```bash
cd Leilao/backend
```

### 2. Instalar Dependências

```bash
npm install
```

### 3. Criar Banco de Dados

#### Opção A: Script SQL

```bash
# Windows
psql -U postgres -d postgres -f database.sql

# macOS/Linux
psql -U postgres -f database.sql
```

#### Opção B: Manualmente no PostgreSQL

```bash
psql -U postgres
```

Dentro do PostgreSQL:

```sql
CREATE DATABASE leilao_db;
\c leilao_db
-- Copie e cole o conteúdo de database.sql aqui
```

#### Opção C: Docker

```bash
docker-compose up -d postgres

# Verificar se está rodando
docker ps
# Output: leilao-postgres rodando na porta 5432
```

### 4. Configurar .env

```bash
# Copiar template
cp .env.example .env

# Editar .env
# Database
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=leilao_db
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres

# Server
PORT=3000
NODE_ENV=development

# JWT (gere uma string aleatória de 32+ chars)
JWT_SECRET=sua_chave_super_secreta_de_32_caracteres_minimo_2024
JWT_EXPIRATION=7d
```

### 5. Iniciar Servidor

```bash
npm run dev
# Output esperado:
# ✅ Conectado ao PostgreSQL
# ✅ Tabelas criadas/verificadas
# 🚀 Servidor rodando em http://localhost:3000
```

### 6. Testar API

```bash
# Health check
curl http://localhost:3000/health

# Output: {"status":"OK","timestamp":"..."}
```

## 📱 Setup do Frontend

### 1. Instalar Dependências

```bash
# Na raiz do projeto
npm install
```

### 2. Descobrir seu IP Local

#### Windows

```cmd
ipconfig
```

Procure por "IPv4 Address" na seção do seu adaptador de rede.

#### macOS/Linux

```bash
ifconfig
```

Procure por "inet" (não loopback).

### 3. Configurar API URL

Editar `src/services/api.ts`:

```typescript
const API_BASE_URL = 'http://192.168.1.100:3000'; // Seu IP aqui
```

### 4. Iniciar Aplicação

```bash
npm start

# Opções:
# i - iOS Simulator
# a - Android Emulator
# w - Web
# Ou abrir Expo Go no seu device
```

## ✅ Verificar Setup

### Checklist Backend

- [ ] PostgreSQL rodando
- [ ] npm dependencies instaladas
- [ ] .env configurado
- [ ] `npm run dev` sem erros
- [ ] `http://localhost:3000/health` responde
- [ ] Tabelas criadas no banco

### Checklist Frontend

- [ ] npm dependencies instaladas
- [ ] API_BASE_URL configurada com seu IP
- [ ] `npm start` sem erros
- [ ] App abre no emulator/device

## 🧪 Testar Fluxo Completo

### 1. Signup

```bash
curl -X POST http://localhost:3000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teste@example.com",
    "password": "Senha123@",
    "name": "João Teste",
    "phone": "(11) 99999-9999"
  }'
```

**Response esperado:**
```json
{
  "message": "Usuário criado com sucesso",
  "user": {"id": 1, "email": "teste@example.com", "name": "João Teste"},
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

### 2. Login

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teste@example.com",
    "password": "Senha123@"
  }'
```

### 3. Get Me

```bash
curl -X GET http://localhost:3000/auth/me \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

### 4. Criar Produto

```bash
curl -X POST http://localhost:3000/products \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "iPhone 14",
    "description": "Ótimo estado",
    "initialPrice": 3000,
    "expirationDate": "2024-06-15T18:00:00Z",
    "imageUrl": "https://example.com/image.jpg"
  }'
```

## 🔗 Postman Collection

1. Abrir Postman
2. Importar: `backend/Postman_Collection.json`
3. Configurar variável `token` com seu JWT
4. Testar endpoints

## 🚨 Troubleshooting

### PostgreSQL não conecta

```bash
# Verificar se está rodando
psql -U postgres -c "SELECT version();"

# Se nada aparecer, reiniciar:
sudo systemctl restart postgresql  # Linux
brew services restart postgresql   # macOS
```

### Porta 3000 já em uso

```bash
# Encontrar processo na porta 3000
lsof -i :3000  # macOS/Linux
netstat -ano | findstr :3000  # Windows

# Alterar PORT no .env para 3001, 3002, etc
```

### Erro de JWT_SECRET

```
error: JWT_SECRET deve ter mínimo 32 caracteres
```

Solução: Gerar uma senha forte no `.env`

### Erro de token expirado

- Fazer logout no app
- Fazer login novamente
- Token é renovado automaticamente

### CORS error

Verificar `CORS_ORIGIN` no backend `.env` (deve ser `*` ou IP do frontend)

## 📚 Próximas Etapas

1. ✅ Setup completo
2. ✅ Testar endpoints com Postman
3. 📱 Testar no device físico
4. 🔔 Configurar Firebase FCM
5. 🚀 Deploy (Vercel/Heroku para backend)

## 📞 Suporte

- Backend README: `backend/README.md`
- Frontend README: `README.md`
- Guia de Refatoração: `REFACTORING_GUIDE.md`

---

Seu setup está pronto! 🎉
