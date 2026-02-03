# 📖 Índice Completo - API Mundo Geek

## 📚 Documentação

- **[README.md](README.md)** - Guia principal com instruções de instalação, endpoints e exemplos
- **[TECHNICAL_DOCS.md](TECHNICAL_DOCS.md)** - Documentação técnica detalhada sobre arquitetura e implementação
- **[TESTING_GUIDE.md](TESTING_GUIDE.md)** - Guia completo de testes com exemplos em cURL
- **[PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)** - Sumário executivo do projeto
- **[DEPLOYMENT.md](DEPLOYMENT.md)** - Guia de deployment e produção

## 🛠️ Configuração

- **[package.json](package.json)** - Dependências e scripts do projeto
- **[tsconfig.json](tsconfig.json)** - Configuração do TypeScript
- **[.env](.env)** - Variáveis de ambiente (COPIAR E CONFIGURAR)
- **[.gitignore](.gitignore)** - Arquivos ignorados pelo Git

## 🐳 Docker

- **[Dockerfile](Dockerfile)** - Imagem Docker para produção
- **[docker-compose.yml](docker-compose.yml)** - Orquestração com PostgreSQL

## 📝 Dados e Exemplos

- **[postman-collection.json](postman-collection.json)** - Coleção Postman pronta para importar
- **[seed-data.json](seed-data.json)** - Dados de exemplo para popular o banco

## 🚀 Scripts

- **[setup.sh](setup.sh)** - Script de inicialização rápida (Linux/macOS)

---

## 📂 Estrutura de Código `src/`

### `server.ts`
Arquivo principal que:
- Cria a instância Express
- Configura middlewares
- Define rotas
- Conecta ao banco de dados
- Inicia o servidor

### `config/index.ts`
Configurações da aplicação:
- Variáveis de ambiente
- Configurações do banco de dados
- Configurações do servidor

### `database/data-source.ts`
Configuração TypeORM:
- Conexão PostgreSQL
- Entidades
- Sincronização de schema
- Logging

### `entities/`

#### `Categoria.ts`
Entidade de Categoria:
- `id`: UUID (chave primária)
- `nome`: string única 3-255 caracteres
- `descricao`: string opcional até 1000 caracteres
- `dataCriacao`: timestamp automático
- `dataAtualizacao`: timestamp automático
- Relacionamento 1:N com Produto

#### `Produto.ts`
Entidade de Produto:
- `id`: UUID (chave primária)
- `nome`: string 3-255 caracteres
- `descricao`: string opcional até 1000 caracteres
- `preco`: decimal(10,2) > 0
- `estoque`: inteiro >= 0
- `dataCriacao`: timestamp automático
- `dataAtualizacao`: timestamp automático
- `categoria`: ManyToOne com Categoria (eager loading)
- `categoriaId`: chave estrangeira

### `services/`

#### `CategoriaService.ts`
Lógica de negócio para Categorias:
- `create()`: Cria categoria (valida unicidade)
- `findAll()`: Lista todas as categorias
- `findById()`: Busca por ID
- `update()`: Atualiza categoria
- `delete()`: Deleta categoria

#### `ProdutoService.ts`
Lógica de negócio para Produtos:
- `create()`: Cria produto (valida categoria)
- `findAll()`: Lista todos os produtos
- `findById()`: Busca por ID
- `findByCategoriaId()`: Busca por categoria
- `update()`: Atualiza produto
- `delete()`: Deleta produto

### `controllers/`

#### `CategoriaController.ts`
Manipulação de requisições HTTP para Categorias:
- `create()`: POST /categorias
- `findAll()`: GET /categorias
- `findById()`: GET /categorias/:id
- `update()`: PUT /categorias/:id
- `delete()`: DELETE /categorias/:id

#### `ProdutoController.ts`
Manipulação de requisições HTTP para Produtos:
- `create()`: POST /produtos
- `findAll()`: GET /produtos
- `findById()`: GET /produtos/:id
- `findByCategoriaId()`: GET /produtos/categoria/:categoriaId
- `update()`: PUT /produtos/:id
- `delete()`: DELETE /produtos/:id

### `routes/`

#### `categoriaRoutes.ts`
Rotas para Categorias:
```
POST   /categorias              CategoriaController.create
GET    /categorias              CategoriaController.findAll
GET    /categorias/:id          CategoriaController.findById
PUT    /categorias/:id          CategoriaController.update
DELETE /categorias/:id          CategoriaController.delete
```

#### `produtoRoutes.ts`
Rotas para Produtos:
```
POST   /produtos                ProdutoController.create
GET    /produtos                ProdutoController.findAll
GET    /produtos/:id            ProdutoController.findById
GET    /produtos/categoria/:id  ProdutoController.findByCategoriaId
PUT    /produtos/:id            ProdutoController.update
DELETE /produtos/:id            ProdutoController.delete
```

### `middlewares/`

#### `errorHandler.ts`
Tratamento centralizado de erros:
- `ValidationError`: Erro de validação (400)
- `NotFoundError`: Recurso não encontrado (404)
- `ConflictError`: Conflito de dados (409)
- `errorHandler`: Middleware de tratamento

### `validates/`

#### `CategoriaValidation.ts`
Schemas Zod para Categoria:
- `CategoriaCreateSchema`: Validação para criação
- `CategoriaUpdateSchema`: Validação para atualização
- `CategoriaParamsSchema`: Validação de parâmetros
- Types: `CategoriaCreateInput`, `CategoriaUpdateInput`

#### `ProdutoValidation.ts`
Schemas Zod para Produto:
- `ProdutoCreateSchema`: Validação para criação
- `ProdutoUpdateSchema`: Validação para atualização
- `ProdutoParamsSchema`: Validação de parâmetros
- Types: `ProdutoCreateInput`, `ProdutoUpdateInput`

---

## 🎯 Endpoints Resumo

### Categorias (5 operações)
```
POST   /api/categorias              Criar categoria
GET    /api/categorias              Listar categorias
GET    /api/categorias/:id          Obter categoria
PUT    /api/categorias/:id          Atualizar categoria
DELETE /api/categorias/:id          Deletar categoria
```

### Produtos (6 operações)
```
POST   /api/produtos                Criar produto
GET    /api/produtos                Listar produtos
GET    /api/produtos/:id            Obter produto
GET    /api/produtos/categoria/:id  Listar por categoria
PUT    /api/produtos/:id            Atualizar produto
DELETE /api/produtos/:id            Deletar produto
```

### Utilitários
```
GET    /health                      Health check
```

---

## 🚀 Inicialização Rápida

### 1. Instalar Dependências
```bash
npm install
```

### 2. Configurar Ambiente
```bash
# Editar .env com credenciais PostgreSQL
nano .env
```

### 3. Criar Banco de Dados
```bash
psql -U postgres -c "CREATE DATABASE mundo_geek;"
```

### 4. Iniciar Desenvolvimento
```bash
npm run dev
```

### 5. Testar
```bash
# Health check
curl http://localhost:3000/health

# Importar postman-collection.json no Postman
# Ou usar exemplos em TESTING_GUIDE.md
```

---

## 📊 Arquitetura

```
Client HTTP Request
        ↓
    Routes
        ↓
   Controllers (Validação HTTP)
        ↓
    Services (Lógica de Negócio)
        ↓
  TypeORM Repositories
        ↓
   PostgreSQL Database
        ↓
Database Response
        ↓
  Controllers (Formatação)
        ↓
HTTP Response JSON
```

---

## ✅ Checklist Funcional

- ✅ CRUD Categorias completo
- ✅ CRUD Produtos completo
- ✅ Relacionamento 1:N
- ✅ Cascata de deleção
- ✅ Validação Zod
- ✅ Tratamento de erros
- ✅ Timestamps automáticos
- ✅ UUIDs para IDs
- ✅ Documentação completa
- ✅ Exemplos de requisições
- ✅ Docker configurado
- ✅ Deployment pronto

---

## 📚 Como Usar Este Projeto

### Para Desenvolvimento
1. Leia [README.md](README.md)
2. Siga as instruções de instalação
3. Use [TECHNICAL_DOCS.md](TECHNICAL_DOCS.md) para entender o código
4. Teste com [TESTING_GUIDE.md](TESTING_GUIDE.md)

### Para Testes
1. Importe [postman-collection.json](postman-collection.json) no Postman
2. Siga os exemplos em [TESTING_GUIDE.md](TESTING_GUIDE.md)
3. Use [seed-data.json](seed-data.json) para população inicial

### Para Produção
1. Leia [DEPLOYMENT.md](DEPLOYMENT.md)
2. Configure variáveis de ambiente seguras
3. Use Docker ou instale no servidor
4. Configure Nginx e SSL
5. Implemente backups

### Para Extensão
1. Estude [TECHNICAL_DOCS.md](TECHNICAL_DOCS.md) seção "Adicionando uma Nova Entidade"
2. Copie padrão de Categoria/Produto
3. Adapte para sua nova entidade
4. Teste com TESTING_GUIDE.md

---

## 🛠️ Dependências Principais

| Pacote | Versão | Propósito |
|--------|--------|----------|
| express | ^4.18.2 | Framework web |
| typeorm | ^0.3.17 | ORM para banco |
| pg | ^8.11.3 | Driver PostgreSQL |
| zod | ^3.22.4 | Validação schemas |
| dotenv | ^16.3.1 | Variáveis ambiente |
| typescript | ^5.3.3 | Linguagem |
| ts-node | ^10.9.2 | Execução TS |
| nodemon | ^3.0.2 | Hot reload |
| tsx | ^4.7.0 | Execução TS otimizada |

---

## 📈 Pronto para Estender

O projeto está estruturado para fácil extensão:

- Adicione novas entidades seguindo o padrão
- Crie validações Zod para cada entidade
- Implemente serviços com lógica de negócio
- Crie controllers e rotas
- Tudo pronto para testes

---

## 📞 Referências

- [Express Documentation](https://expressjs.com/)
- [TypeORM Documentation](https://typeorm.io/)
- [Zod Documentation](https://zod.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

---

## 🎓 Conclusão

A API **Mundo Geek** é uma solução completa e pronta para produção que demonstra:

✅ Arquitetura profissional e escalável
✅ Código limpo e bem organizado
✅ Documentação abrangente
✅ Boas práticas de desenvolvimento
✅ Fácil manutenção e extensão
✅ Segurança e validação robustas

**Tudo que você precisa para um projeto empresarial!**

---

*Desenvolvido com ❤️ para a disciplina de Programação Web - Arquitetura e Banco de Dados*

*Última atualização: Fevereiro 2024*
