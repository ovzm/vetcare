# VetCare API — Clínica Veterinária

Backend REST de uma clínica veterinária: cadastro de **tutores**, **pets** e **consultas**. Usa autenticação externa pelo **Firebase**, token **JWT** próprio, **PostgreSQL** via **Prisma** (em container Docker ou na nuvem) e é organizado em **Routes → Controllers → Services**.

## Requisitos atendidos

| Requisito | Onde está |
|---|---|
| Autenticação externa (Firebase) | `src/config/firebase.js`, `src/services/auth.service.js` |
| JWT | `src/utils/jwt.js` (gera o token com `jose`) e `src/middlewares/auth.middleware.js` (protege as rotas) |
| Express | `src/app.js`, `src/server.js` |
| SGBD externo (container ou nuvem) + Prisma | `docker-compose.yml`, `prisma/schema.prisma`, `src/config/prisma.js` |
| Rotas REST para CRUD | `src/routes/tutor.routes.js`, `pet.routes.js`, `consulta.routes.js` |
| Controller / Service / Routes | `src/controllers`, `src/services`, `src/routes` |
| Publicação (opcional) | `Dockerfile` e a seção "Deploy" abaixo |
| API Key e versionamento (padrão do repositório de referência) | `src/middlewares/apiKey.middleware.js`, `src/middlewares/versao.middleware.js` |

## Modelo de dados

```
Usuario (Firebase) 1 ──── N Consulta
Tutor              1 ──── N Pet  1 ──── N Consulta
```

- **Usuario**: veterinário ou atendente. O id é o UID do Firebase e a senha fica só no Firebase.
- **Tutor**: nome, CPF (único), telefone, e-mail e endereço.
- **Pet**: nome, espécie (`CACHORRO`, `GATO`, `AVE`, `ROEDOR`, `REPTIL`, `OUTRO`), raça, sexo, data de nascimento, peso e tutor.
- **Consulta**: data/hora, motivo, diagnóstico, tratamento, valor, status (`AGENDADA`, `REALIZADA`, `CANCELADA`), pet e o usuário que registrou (tirado do JWT).

### Regras de negócio
- O tutor só pode ser removido se não tiver pets. O pet só pode ser removido se não tiver consultas.
- Não é possível agendar consulta no passado.
- Consulta cancelada não pode mais ser alterada.
- Pet precisa de um tutor existente, e consulta precisa de um pet existente.
- CPF é único e tem 11 dígitos. A data de nascimento não pode estar no futuro.

## Estrutura

```
prisma/
  schema.prisma            # modelos Usuario, Tutor, Pet, Consulta
  migrations/              # SQL de criação das tabelas
src/
  config/                  # firebase.js, prisma.js
  controllers/             # recebem req/res e chamam os services
  services/                # regras de negócio + Prisma
  routes/                  # definição das rotas
  middlewares/             # autenticação JWT e tratamento de erros
  utils/                   # jwt.js, AppError.js, validacao.js
  app.js / server.js
requests.http              # requisições prontas para testar no VS Code
```

## API Key, versão e paginação

- **API Key**: todas as rotas `/api` exigem o header `ApiKey` com o valor de `API_KEY` do `.env`. Ela identifica o aplicativo. O JWT identifica o usuário.
- **Versão**: toda resposta traz os headers `X-API-Version` e `X-Powered-By` (versão em `src/utils/versao.js`).
- **Paginação**: as listagens aceitam `?pagina=1&limite=20` (limite máximo 100) e respondem `{ "dados": [...], "paginacao": { "pagina", "limite", "total", "totalPaginas" } }`.

## Como funciona a autenticação

1. `POST /api/auth/register` ou `POST /api/auth/login` envia e-mail e senha.
2. O **Firebase** valida as credenciais.
3. O usuário é salvo ou atualizado na tabela `usuarios`.
4. A API devolve um **JWT** (HS256). Nas outras rotas, envie o header `Authorization: Bearer <token>`.

## Como rodar

### 1. Firebase
1. Acesse https://console.firebase.google.com e crie um projeto.
2. Vá em **Authentication → Começar → Método de login → E-mail/senha** e ative.
3. Em **Configurações do projeto → Geral → Seus apps**, clique em **Web (`</>`)** e registre um app.
4. Copie os valores do `firebaseConfig` para o `.env`.

### 2. Ambiente
```bash
npm install
copy .env.example .env      # Linux/Mac: cp .env.example .env
```
Preencha o `.env` com os dados do Firebase, o `JWT_SECRET` e a `DATABASE_URL`.

### 3. Banco
- **Docker:** `docker compose up -d db`
- **Nuvem:** crie um banco grátis no [Neon](https://neon.tech) ou no [Supabase](https://supabase.com) e cole a connection string em `DATABASE_URL`.

### 4. Tabelas e servidor
```bash
npm run prisma:deploy
npm run dev
```
A API sobe em http://localhost:3000. Para testar se está no ar, abra http://localhost:3000/health.

### 5. Testar
**Bruno (recomendado):** abra o Bruno → *Open Collection* → escolha a pasta `bruno/` do projeto → selecione o ambiente **Local** (canto superior direito) e troque `apiKey` pelo mesmo valor do `API_KEY` do `.env`. Rode *Auth → Registrar* (ou *Login*): o token é salvo sozinho. Depois rode as pastas na ordem (00 a 06): cada cadastro guarda o id criado para as próximas requisições, a pasta *05 Erros* demonstra os 401, 400, 404 e 409, e a *06 Limpeza* apaga o que foi criado.

**VS Code:** instale a extensão **REST Client** no VS Code e abra o arquivo `requests.http`. Faça o *register* ou o *login*, copie o `token` da resposta para a variável `@token` e teste as outras rotas.
`npm run prisma:studio` abre uma interface para ver os dados do banco.

## Rotas

| Método | Rota | Descrição |
|---|---|---|
| GET | `/health` | status da API e do banco |
| POST | `/api/auth/register` | `{nome, email, senha}` |
| POST | `/api/auth/login` | `{email, senha}` → JWT |
| GET | `/api/auth/me` | usuário logado |
| POST | `/api/auth/refresh` | gera um novo token |
| GET | `/api/tutores` | lista (`?busca=`) |
| GET | `/api/tutores/:id` | tutor com os pets dele |
| GET | `/api/tutores/:id/pets` | pets do tutor |
| POST/PUT/PATCH/DELETE | `/api/tutores[/:id]` | CRUD |
| GET | `/api/pets` | lista (`?busca=` `?especie=` `?tutorId=`) |
| GET | `/api/pets/:id` | pet com o tutor |
| GET | `/api/pets/:id/consultas` | histórico de consultas |
| POST/PUT/PATCH/DELETE | `/api/pets[/:id]` | CRUD |
| GET | `/api/consultas` | lista (`?petId=` `?status=` `?data=AAAA-MM-DD`) |
| GET | `/api/consultas/:id` | detalhe |
| POST/PUT/PATCH/DELETE | `/api/consultas[/:id]` | CRUD |

Todas as rotas `/api` exigem o header `ApiKey`. Todas, exceto `register` e `login`, exigem também o JWT. `/health` é pública.

Códigos de resposta: `200`, `201`, `204`, `400` (validação), `401` (token ou credencial), `404`, `409` (duplicado ou registro vinculado), `500`/`503`.

## Deploy (opcional)

**Render** (grátis): suba o projeto no GitHub. No https://render.com, crie um *Web Service* a partir do repositório, escolha **Docker** e cadastre as variáveis do `.env`, usando a `DATABASE_URL` do Neon ou do Supabase. Ao iniciar, o container roda `prisma migrate deploy`.

**Tudo em containers:** `docker compose up -d --build` sobe o banco e a API juntos.
