# 📋 Documentação Técnica - API Mundo Geek

## Índice
1. [Visão Geral](#visão-geral)
2. [Arquitetura](#arquitetura)
3. [Configuração do Banco de Dados](#configuração-do-banco-de-dados)
4. [Guia de Desenvolvimento](#guia-de-desenvolvimento)
5. [Padrões e Convenções](#padrões-e-convenções)
6. [Fluxo de Dados](#fluxo-de-dados)
7. [Tratamento de Erros](#tratamento-de-erros)
8. [Validações Implementadas](#validações-implementadas)

---

## Visão Geral

A API de Gerenciamento de Loja "Mundo Geek" é uma aplicação Node.js construída com TypeScript, Express e TypeORM. Segue o padrão arquitetural MVC com uma camada adicional de Services para encapsular a lógica de negócio.

### Objetivos:
- Gerenciar categorias de produtos
- Gerenciar inventário de produtos
- Garantir integridade de dados através de validações rigorosas
- Fornecer uma API RESTful bem estruturada e intuitiva

---

## Arquitetura

### Padrão Arquitetural: MVC + Services

```
Cliente HTTP
    ↓
Routes (Mapeamento de URLs)
    ↓
Controllers (Manipulação de Requisições)
    ↓
Services (Lógica de Negócio)
    ↓
Repositories (TypeORM)
    ↓
Database (PostgreSQL)
```

### Camadas da Aplicação

#### 1. **Routes** (`src/routes/`)
Responsáveis por mapear URLs HTTP para os controladores correspondentes.

```typescript
// Exemplo: categoriaRoutes.ts
router.post('/', CategoriaController.create);
router.get('/', CategoriaController.findAll);
router.get('/:id', CategoriaController.findById);
```

#### 2. **Controllers** (`src/controllers/`)
Manipulam requisições HTTP, validam entrada (delegando ao Zod) e chamam os serviços.

```typescript
static async create(req: Request, res: Response, next: NextFunction) {
  try {
    const data = CategoriaCreateSchema.parse(req.body); // Validação
    const categoria = await CategoriaService.create(data); // Serviço
    res.status(201).json({ success: true, data: categoria });
  } catch (error) {
    next(error); // Middleware de erro
  }
}
```

#### 3. **Services** (`src/services/`)
Encapsulam a lógica de negócio e orquestram operações de banco de dados.

```typescript
static async create(data: CategoriaCreateInput): Promise<Categoria> {
  // Verificar regras de negócio
  const existing = await categoriaRepository.findOne({
    where: { nome: data.nome },
  });
  
  if (existing) {
    throw new ConflictError('Categoria já existe');
  }
  
  // Executar operação
  const categoria = categoriaRepository.create(data);
  return await categoriaRepository.save(categoria);
}
```

#### 4. **Entities** (`src/entities/`)
Definem a estrutura das tabelas e seus relacionamentos usando decoradores TypeORM.

```typescript
@Entity('categorias')
export class Categoria {
  @PrimaryGeneratedColumn('uuid')
  id!: string;
  
  @Column({ type: 'varchar', length: 255, unique: true })
  nome!: string;
  
  @OneToMany(() => Produto, (produto) => produto.categoria)
  produtos?: Produto[];
}
```

#### 5. **Validations** (`src/validates/`)
Definem esquemas Zod para validação de dados de entrada.

```typescript
export const CategoriaCreateSchema = z.object({
  nome: z.string().min(3).max(255),
  descricao: z.string().max(1000).optional(),
});
```

#### 6. **Middlewares** (`src/middlewares/`)
Processam requisições globalmente (tratamento de erros, logging, etc).

```typescript
export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Tratamento centralizado de erros
};
```

---

## Configuração do Banco de Dados

### TypeORM Data Source

Arquivo: `src/database/data-source.ts`

```typescript
export const AppDataSource = new DataSource({
  type: 'postgres',
  host: config.database.host,
  port: config.database.port,
  username: config.database.username,
  password: config.database.password,
  database: config.database.database,
  synchronize: true, // Sincroniza schema automaticamente
  entities: [Categoria, Produto],
});
```

### Variáveis de Ambiente

Arquivo: `.env`

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=sua_senha
DB_DATABASE=mundo_geek
NODE_ENV=development
PORT=3000
```

### Criação do Banco de Dados

```sql
-- Conecte ao PostgreSQL e execute:
CREATE DATABASE mundo_geek;

-- As tabelas serão criadas automaticamente pelo TypeORM
-- quando a aplicação iniciar (graças a synchronize: true)
```

### Relacionamento 1:N (Categoria → Produto)

#### Tabela: categorias
```sql
CREATE TABLE categorias (
  id UUID PRIMARY KEY,
  nome VARCHAR(255) UNIQUE NOT NULL,
  descricao TEXT,
  dataCriacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  dataAtualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Tabela: produtos
```sql
CREATE TABLE produtos (
  id UUID PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  descricao TEXT,
  preco DECIMAL(10, 2) NOT NULL,
  estoque INT DEFAULT 0,
  categoriaId UUID NOT NULL REFERENCES categorias(id) ON DELETE CASCADE,
  dataCriacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  dataAtualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## Guia de Desenvolvimento

### Adicionando uma Nova Entidade

#### 1. Criar a Entidade
```typescript
// src/entities/Exemplo.ts
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('exemplos')
export class Exemplo {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 255 })
  nome!: string;
}
```

#### 2. Adicionar ao Data Source
```typescript
// src/database/data-source.ts
entities: [Categoria, Produto, Exemplo],
```

#### 3. Criar Validações
```typescript
// src/validates/ExemploValidation.ts
import { z } from 'zod';

export const ExemploCreateSchema = z.object({
  nome: z.string().min(3).max(255),
});
```

#### 4. Criar Service
```typescript
// src/services/ExemploService.ts
export class ExemploService {
  static async create(data: ExemploCreateInput): Promise<Exemplo> {
    // Lógica aqui
  }
}
```

#### 5. Criar Controller
```typescript
// src/controllers/ExemploController.ts
export class ExemploController {
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = ExemploCreateSchema.parse(req.body);
      const resultado = await ExemploService.create(data);
      res.status(201).json({ success: true, data: resultado });
    } catch (error) {
      next(error);
    }
  }
}
```

#### 6. Criar Rotas
```typescript
// src/routes/exemploRoutes.ts
import { Router } from 'express';
import { ExemploController } from '../controllers/ExemploController';

const router = Router();

router.post('/', ExemploController.create);
router.get('/', ExemploController.findAll);

export default router;
```

#### 7. Registrar Rotas no Server
```typescript
// src/server.ts
app.use('/api/exemplos', exemploRoutes);
```

---

## Padrões e Convenções

### Nomenclatura

| Elemento | Padrão | Exemplo |
|----------|--------|---------|
| Entidades | PascalCase | `Categoria`, `Produto` |
| Propriedades | camelCase | `dataCriacao`, `categoriaId` |
| Métodos | camelCase | `findById()`, `create()` |
| Constantes | UPPER_SNAKE_CASE | `DB_HOST`, `PORT` |
| Arquivos | PascalCase (classes) | `CategoriaService.ts` |

### Tipos e Interfaces

Sempre use tipos explícitos:

```typescript
// ✓ Bom
interface CreateCategoryInput {
  nome: string;
  descricao?: string;
}

// ✗ Evitar
function create(data) { // Sem tipo!
  // ...
}
```

### Tratamento de Erros

Sempre lance erros customizados:

```typescript
// ✓ Bom
throw new NotFoundError('Categoria não encontrada');
throw new ConflictError('Nome já existe');

// ✗ Evitar
throw new Error('Algo deu errado');
```

### Async/Await

Use sempre `async/await` em vez de `.then()`:

```typescript
// ✓ Bom
const categoria = await service.findById(id);

// ✗ Evitar
service.findById(id).then(cat => {
  // ...
});
```

---

## Fluxo de Dados

### Exemplo: Criar Categoria

```
POST /api/categorias
│
├─ Express passa para Route
│   │
│   └─ Route executa CategoriaController.create()
│       │
│       ├─ CategoriaCreateSchema.parse(req.body)  ← Valida dados
│       │   └─ Se inválido → ZodError → errorHandler → 400 Bad Request
│       │
│       ├─ CategoriaService.create(data)  ← Lógica de negócio
│       │   │
│       │   ├─ Verifica se nome já existe
│       │   │   └─ Se existe → ConflictError → errorHandler → 409 Conflict
│       │   │
│       │   ├─ categoriaRepository.create(data)  ← Cria entidade
│       │   └─ categoriaRepository.save(categoria)  ← Salva no BD
│       │       └─ SQL: INSERT INTO categorias ...
│       │
│       └─ Response (201 Created)
│           {
│             "success": true,
│             "data": { ... }
│           }
│
└─ Se erro não tratado → errorHandler global → 500 Internal Server Error
```

---

## Tratamento de Erros

### Hierarquia de Erros

```
Error
├── ValidationError (400)
│   └── Erro de validação Zod
├── NotFoundError (404)
│   └── Recurso não encontrado
├── ConflictError (409)
│   └── Conflito (ex: duplicação de nome único)
└── Erros genéricos (500)
    └── Erros não previstos
```

### Implementação

```typescript
// Classe de erro customizado
export class NotFoundError extends Error {
  constructor(public message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

// Service
static async findById(id: string): Promise<Categoria> {
  const categoria = await categoriaRepository.findOne({ where: { id } });
  
  if (!categoria) {
    throw new NotFoundError(`Categoria ${id} não encontrada`);
  }
  
  return categoria;
}

// Middleware de erro
export const errorHandler = (error, req, res, next) => {
  if (error instanceof NotFoundError) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
  
  // ... outros tipos de erro
};
```

---

## Validações Implementadas

### Categoria

#### Create
| Campo | Tipo | Regras | Erro |
|-------|------|--------|------|
| `nome` | string | Min 3, Max 255, Único | "O nome deve ter 3-255 caracteres" |
| `descricao` | string | Opcional, Max 1000 | "A descrição não pode exceder 1000" |

#### Update
| Campo | Tipo | Regras | Erro |
|-------|------|--------|------|
| `nome` | string | Min 3, Max 255, Único (se alterado) | "O nome deve ter 3-255 caracteres" |
| `descricao` | string | Opcional, Max 1000 | "A descrição não pode exceder 1000" |

### Produto

#### Create
| Campo | Tipo | Regras | Erro |
|-------|------|--------|------|
| `nome` | string | Min 3, Max 255 | "O nome deve ter 3-255 caracteres" |
| `descricao` | string | Opcional, Max 1000 | "A descrição não pode exceder 1000" |
| `preco` | number | > 0, 2 casas decimais | "O preço deve ser > 0 com 2 decimais" |
| `estoque` | number | Inteiro, >= 0 | "O estoque deve ser inteiro e >= 0" |
| `categoriaId` | UUID | Deve existir | "ID da categoria inválido" |

#### Update
Todos os campos opcionais, mesmas regras quando fornecidos.

---

## Exemplo de Teste Manual

### 1. Iniciar o Servidor
```bash
npm run dev
```

### 2. Criar uma Categoria
```bash
curl -X POST http://localhost:3000/api/categorias \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Livros",
    "descricao": "Livros de ficção científica"
  }'
```

Salve o `id` retornado como `CATEGORIA_ID`.

### 3. Criar um Produto
```bash
curl -X POST http://localhost:3000/api/produtos \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Dune",
    "descricao": "Clássico de ficção científica",
    "preco": 45.90,
    "estoque": 30,
    "categoriaId": "CATEGORIA_ID"
  }'
```

### 4. Listar Produtos
```bash
curl http://localhost:3000/api/produtos
```

---

## Referências Úteis

- [TypeORM Documentation](https://typeorm.io/)
- [Express.js Guide](https://expressjs.com/)
- [Zod Documentation](https://zod.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

