# 🧪 Guia de Testes - API Mundo Geek

Este documento descreve como testar todos os endpoints da API Mundo Geek.

## Pré-requisitos

- API rodando em `http://localhost:3000`
- Postman ou cURL instalado
- PostgreSQL conectado

## Teste de Saúde

### Health Check

```bash
curl -X GET http://localhost:3000/health
```

**Resposta esperada (200):**
```json
{
  "status": "API rodando com sucesso!"
}
```

---

## Testes - Categorias

### 1. Criar uma Categoria

```bash
curl -X POST http://localhost:3000/api/categorias \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Jogos de Tabuleiro",
    "descricao": "Jogos estratégicos e de diversão para toda a família"
  }'
```

**Resposta esperada (201):**
```json
{
  "success": true,
  "message": "Categoria criada com sucesso",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "nome": "Jogos de Tabuleiro",
    "descricao": "Jogos estratégicos e de diversão para toda a família",
    "dataCriacao": "2024-02-02T10:30:00.000Z",
    "dataAtualizacao": "2024-02-02T10:30:00.000Z"
  }
}
```

**Salve o ID para usar nos próximos testes:**
```bash
CATEGORIA_ID="550e8400-e29b-41d4-a716-446655440000"
```

### 2. Criar Categoria com Nome Duplicado (Erro)

```bash
curl -X POST http://localhost:3000/api/categorias \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Jogos de Tabuleiro"
  }'
```

**Resposta esperada (409 Conflict):**
```json
{
  "success": false,
  "message": "Uma categoria com este nome já existe"
}
```

### 3. Criar Categoria com Nome Muito Curto (Erro)

```bash
curl -X POST http://localhost:3000/api/categorias \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "AB"
  }'
```

**Resposta esperada (400 Bad Request):**
```json
{
  "success": false,
  "message": "Erro de validação",
  "errors": {
    "nome": ["O nome da categoria deve ter no mínimo 3 caracteres"]
  }
}
```

### 4. Listar Todas as Categorias

```bash
curl -X GET http://localhost:3000/api/categorias
```

**Resposta esperada (200):**
```json
{
  "success": true,
  "message": "Categorias encontradas",
  "total": 1,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "nome": "Jogos de Tabuleiro",
      "descricao": "Jogos estratégicos e de diversão para toda a família",
      "dataCriacao": "2024-02-02T10:30:00.000Z",
      "dataAtualizacao": "2024-02-02T10:30:00.000Z",
      "produtos": []
    }
  ]
}
```

### 5. Obter Categoria por ID

```bash
curl -X GET http://localhost:3000/api/categorias/$CATEGORIA_ID
```

**Resposta esperada (200):** Dados da categoria específica

### 6. Obter Categoria com ID Inválido (Erro)

```bash
curl -X GET http://localhost:3000/api/categorias/invalid-id
```

**Resposta esperada (400 Bad Request):**
```json
{
  "success": false,
  "message": "Erro de validação",
  "errors": {
    "id": ["ID inválido"]
  }
}
```

### 7. Obter Categoria Inexistente (Erro)

```bash
curl -X GET http://localhost:3000/api/categorias/550e8400-e29b-41d4-a716-999999999999
```

**Resposta esperada (404 Not Found):**
```json
{
  "success": false,
  "message": "Categoria com ID 550e8400-e29b-41d4-a716-999999999999 não encontrada"
}
```

### 8. Atualizar Categoria

```bash
curl -X PUT http://localhost:3000/api/categorias/$CATEGORIA_ID \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Jogos Modernos",
    "descricao": "Jogos atualizados de estratégia e diversão"
  }'
```

**Resposta esperada (200):** Categoria atualizada

### 9. Deletar Categoria

```bash
curl -X DELETE http://localhost:3000/api/categorias/$CATEGORIA_ID
```

**Resposta esperada (204 No Content):** Sem corpo na resposta

### 10. Confirmar Deleção

```bash
curl -X GET http://localhost:3000/api/categorias/$CATEGORIA_ID
```

**Resposta esperada (404):** Categoria não encontrada

---

## Testes - Produtos

### 1. Criar uma Categoria (para usar nos testes)

```bash
curl -X POST http://localhost:3000/api/categorias \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Action Figures",
    "descricao": "Miniaturas colecionáveis"
  }'
```

Salve o ID retornado como `CATEGORIA_ID`.

### 2. Criar um Produto

```bash
curl -X POST http://localhost:3000/api/produtos \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Batman Premium Figure",
    "descricao": "Figura colecionável premium do Batman",
    "preco": 159.90,
    "estoque": 10,
    "categoriaId": "'$CATEGORIA_ID'"
  }'
```

**Resposta esperada (201):**
```json
{
  "success": true,
  "message": "Produto criado com sucesso",
  "data": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "nome": "Batman Premium Figure",
    "descricao": "Figura colecionável premium do Batman",
    "preco": "159.90",
    "estoque": 10,
    "dataCriacao": "2024-02-02T10:35:00.000Z",
    "dataAtualizacao": "2024-02-02T10:35:00.000Z",
    "categoria": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "nome": "Action Figures"
    },
    "categoriaId": "550e8400-e29b-41d4-a716-446655440000"
  }
}
```

Salve o ID como `PRODUTO_ID`.

### 3. Criar Produto com Preço Inválido (Erro)

```bash
curl -X POST http://localhost:3000/api/produtos \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Produto Teste",
    "preco": -50,
    "estoque": 5,
    "categoriaId": "'$CATEGORIA_ID'"
  }'
```

**Resposta esperada (400):**
```json
{
  "success": false,
  "message": "Erro de validação",
  "errors": {
    "preco": ["O preço deve ser maior que zero"]
  }
}
```

### 4. Criar Produto com Categoria Inexistente (Erro)

```bash
curl -X POST http://localhost:3000/api/produtos \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Produto Teste",
    "preco": 50.00,
    "estoque": 5,
    "categoriaId": "550e8400-e29b-41d4-a716-999999999999"
  }'
```

**Resposta esperada (404):**
```json
{
  "success": false,
  "message": "Categoria com ID 550e8400-e29b-41d4-a716-999999999999 não encontrada"
}
```

### 5. Listar Todos os Produtos

```bash
curl -X GET http://localhost:3000/api/produtos
```

**Resposta esperada (200):** Lista de todos os produtos

### 6. Obter Produto por ID

```bash
curl -X GET http://localhost:3000/api/produtos/$PRODUTO_ID
```

**Resposta esperada (200):** Dados do produto específico

### 7. Listar Produtos por Categoria

```bash
curl -X GET http://localhost:3000/api/produtos/categoria/$CATEGORIA_ID
```

**Resposta esperada (200):** Lista de produtos da categoria

### 8. Atualizar Produto

```bash
curl -X PUT http://localhost:3000/api/produtos/$PRODUTO_ID \
  -H "Content-Type: application/json" \
  -d '{
    "preco": 199.90,
    "estoque": 8
  }'
```

**Resposta esperada (200):** Produto atualizado

### 9. Deletar Produto

```bash
curl -X DELETE http://localhost:3000/api/produtos/$PRODUTO_ID
```

**Resposta esperada (204 No Content)**

### 10. Confirmar Deleção

```bash
curl -X GET http://localhost:3000/api/produtos/$PRODUTO_ID
```

**Resposta esperada (404):** Produto não encontrado

---

## Teste de Cascata (Deletar Categoria com Produtos)

### 1. Criar categoria

```bash
curl -X POST http://localhost:3000/api/categorias \
  -H "Content-Type: application/json" \
  -d '{"nome": "Teste Cascata"}'
```

Salve como `CAT_CASCADE_ID`.

### 2. Criar produtos

```bash
curl -X POST http://localhost:3000/api/produtos \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Produto 1",
    "preco": 10.00,
    "estoque": 5,
    "categoriaId": "'$CAT_CASCADE_ID'"
  }'

curl -X POST http://localhost:3000/api/produtos \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Produto 2",
    "preco": 20.00,
    "estoque": 3,
    "categoriaId": "'$CAT_CASCADE_ID'"
  }'
```

### 3. Deletar categoria

```bash
curl -X DELETE http://localhost:3000/api/categorias/$CAT_CASCADE_ID
```

### 4. Verificar se produtos foram deletados

```bash
curl http://localhost:3000/api/produtos
```

**Resultado esperado:** Os 2 produtos devem ter sido deletados em cascata

---

## Usando Postman

1. Importe o arquivo `postman-collection.json` no Postman
2. Configure a variável `base_url` como `http://localhost:3000/api`
3. Execute as requisições na ordem sugerida
4. Observe as respostas e códigos de status

---

## Checklist de Validação

- [ ] Health check retorna 200
- [ ] Criar categoria retorna 201
- [ ] Nome duplicado retorna 409
- [ ] Nome muito curto retorna 400 com erro de validação
- [ ] Listar categorias retorna 200
- [ ] Obter categoria por ID retorna 200
- [ ] ID inválido retorna 400
- [ ] ID inexistente retorna 404
- [ ] Atualizar categoria retorna 200
- [ ] Deletar categoria retorna 204
- [ ] Criar produto com categoria inválida retorna 404
- [ ] Criar produto com preço negativo retorna 400
- [ ] Listar produtos retorna 200
- [ ] Listar produtos por categoria retorna 200
- [ ] Deletar categoria em cascata deleta produtos

---

## Dicas de Teste

- Use variáveis de ambiente no shell para armazenar IDs
- Sempre copie os IDs retornados para usar em requisições subsequentes
- Teste casos de erro tanto quanto casos de sucesso
- Verifique os códigos HTTP e mensagens de erro
- Use o header `Content-Type: application/json` em todos os POST e PUT

