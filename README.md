# Biblioteca Virtual

Aplicação web de uma **Biblioteca Virtual** desenvolvida com **React** no front-end e **Node.js, Express e SQLite3** no back-end, organizada no padrão **MVC**.

## Estrutura do Projeto

- `src/`: Front-end em React (`views/`, `components/`, `services/`, `tests/`)
- `server/`: Back-end em Node.js (`src/config/`, `src/models/`, `src/controllers/`, `src/middlewares/`, `src/routes/`, `src/utils/`, `src/app.js`, `index.js`, `tests/`)

## Funcionalidades

- **Cadastro e Autenticação de Contas**: criação de conta com nome, e-mail e senha (hash com `scrypt`), login e logout.
- **Sessão Persistente com Refresh Token**: ao entrar ou cadastrar-se, a API emite um `accessToken` JWT (15 minutos) e grava um `refreshToken` (7 dias) em cookie `httpOnly` com rotação no banco SQLite, restaurando a sessão automaticamente ao recarregar a página.
- **Biblioteca Individual por Usuário**: cada usuário visualiza, cria, edita e remove apenas os seus próprios livros.

## Como Iniciar a Aplicação

### 1. Instalar dependências

Na raiz do projeto (front-end):

```bash
npm install
```

Na pasta `server` (back-end):

```bash
cd server
npm install
```

### 2. Iniciar o Back-end

Dentro da pasta `server`:

```bash
npm start
```

O servidor será iniciado em `http://localhost:3001` e criará automaticamente o banco SQLite `server/biblioteca.db` com as tabelas `livros`, `usuarios` e `refresh_tokens`.

### 3. Iniciar o Front-end

Em outro terminal, na raiz do projeto:

```bash
npm run dev
```

A aplicação estará disponível no endereço exibido pelo Vite (geralmente `http://localhost:5173`).

## Endpoints da API

Base URL: `http://localhost:3001`

### Saúde e Autenticação

| Método | Rota                 | Descrição                                                                      |
| ------ | -------------------- | ------------------------------------------------------------------------------ |
| `GET`  | `/api/health`        | Verifica se a API está online (`{ "status": "ok" }`)                           |
| `POST` | `/api/usuarios`      | Cadastra uma nova conta (`nome`, `email`, `senha`) e inicia a sessão           |
| `POST` | `/api/auth/register` | Alias para cadastro de nova conta                                              |
| `POST` | `/api/auth/login`    | Autentica com `email` e `senha`, retornando `accessToken` e cookie `httpOnly`  |
| `POST` | `/api/auth/refresh`  | Renova o `accessToken` e rotaciona o `refreshToken` usando o cookie `httpOnly` |
| `POST` | `/api/auth/logout`   | Revoga o `refreshToken` atual e limpa o cookie                                 |

### Livros (requerem header `Authorization: Bearer <accessToken>`)

| Método   | Rota              | Descrição                                                  |
| -------- | ----------------- | ---------------------------------------------------------- |
| `GET`    | `/api/livros`     | Lista os livros criados pelo usuário autenticado           |
| `GET`    | `/api/livros/:id` | Busca um livro específico do usuário autenticado pelo `id` |
| `POST`   | `/api/livros`     | Cria um novo livro vinculado ao usuário autenticado        |
| `PUT`    | `/api/livros/:id` | Atualiza um livro pertencente ao usuário autenticado       |
| `DELETE` | `/api/livros/:id` | Remove um livro pertencente ao usuário autenticado         |

### Exemplo de corpo (JSON) para cadastro (`POST /api/usuarios`)

```json
{
  "nome": "Maria Silva",
  "email": "maria@exemplo.com",
  "senha": "segredo123"
}
```

> `nome`, `email` válido e `senha` com no mínimo 6 caracteres são obrigatórios.

### Exemplo de corpo (JSON) para `POST` e `PUT` em `/api/livros`

```json
{
  "titulo": "Dom Casmurro",
  "autor": "Machado de Assis",
  "genero": "Romance Clássico",
  "nota": 5,
  "capa": "https://exemplo.com/capa.jpg",
  "sinopse": "Anotações ou sinopse do livro."
}
```

> `titulo`, `autor` e `nota` (inteiro de `1` a `5`) são obrigatórios.

## Testes e Lint

Na raiz do projeto (front-end):

```bash
npm test
npm run lint
npm run build
```

Na pasta `server` (back-end):

```bash
npm test
```
