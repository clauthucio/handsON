#!/bin/bash

# Script de inicialização rápida do projeto Mundo Geek API
# Funciona em Linux/macOS

echo "🚀 Iniciando Mundo Geek API..."
echo ""

# Verificar se Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não encontrado. Por favor, instale o Node.js primeiro."
    exit 1
fi

echo "✓ Node.js versão: $(node --version)"

# Verificar se npm está instalado
if ! command -v npm &> /dev/null; then
    echo "❌ npm não encontrado. Por favor, instale o npm primeiro."
    exit 1
fi

echo "✓ npm versão: $(npm --version)"

# Verificar se PostgreSQL está disponível
if ! command -v psql &> /dev/null; then
    echo "⚠️  PostgreSQL não encontrado. Verifique se está instalado e rodando."
    echo "   Se estiver usando Docker, execute: docker run --name mundo-geek-db -e POSTGRES_PASSWORD=senha -p 5432:5432 -d postgres"
else
    echo "✓ PostgreSQL encontrado"
fi

echo ""
echo "📦 Instalando dependências..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Erro ao instalar dependências"
    exit 1
fi

echo ""
echo "⚙️  Configurando variáveis de ambiente..."

# Verificar se .env existe
if [ ! -f .env ]; then
    echo "Criando arquivo .env..."
    cat > .env << EOF
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=sua_senha_aqui
DB_DATABASE=mundo_geek

NODE_ENV=development
PORT=3000
EOF
    echo "✓ Arquivo .env criado. Por favor, configure suas credenciais PostgreSQL."
else
    echo "✓ Arquivo .env já existe"
fi

echo ""
echo "✅ Configuração concluída!"
echo ""
echo "Próximos passos:"
echo "1. Configure as variáveis de ambiente em .env com suas credenciais PostgreSQL"
echo "2. Crie o banco de dados: CREATE DATABASE mundo_geek;"
echo "3. Inicie o servidor: npm run dev"
echo ""
echo "A API estará disponível em: http://localhost:3000"
echo "Health check: http://localhost:3000/health"
