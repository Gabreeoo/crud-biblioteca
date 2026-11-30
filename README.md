# Biblioteca Virtual (CRUD)

Aplicação web de **Biblioteca Virtual** desenvolvida com **React + Vite** no front-end e **Node.js + Express + CORS + SQLite3** no back-end, organizada no padrão **MVC**.

## Estrutura do Projeto

- `src/`: Front-end em React (`views/`, `components/`, `services/`)
- `server/`: Back-end em Node.js (`src/config/`, `src/models/`, `src/controllers/`, `src/routes/`, `src/app.js`, `index.js`)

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

O servidor será iniciado em `http://localhost:3001` e criará automaticamente o banco SQLite `server/biblioteca.db` com alguns livros iniciais.

### 3. Iniciar o Front-end

Em outro terminal, na raiz do projeto:

```bash
npm run dev
```

A aplicação estará disponível no endereço exibido pelo Vite (geralmente `http://localhost:5173`).

## Endpoints da API

Base URL: `http://localhost:3001`

| Método   | Rota              | Descrição                                            |
| -------- | ----------------- | ---------------------------------------------------- |
| `GET`    | `/api/health`     | Verifica se a API está online (`{ "status": "ok" }`) |
| `GET`    | `/api/livros`     | Lista todos os livros cadastrados                    |
| `GET`    | `/api/livros/:id` | Busca um livro específico pelo `id`                  |
| `POST`   | `/api/livros`     | Cria um novo livro                                   |
| `PUT`    | `/api/livros/:id` | Atualiza os dados de um livro existente              |
| `DELETE` | `/api/livros/:id` | Remove um livro pelo `id`                            |

### Exemplo de corpo (JSON) para `POST` e `PUT`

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
