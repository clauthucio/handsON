# 🚀 Guia de Deployment e Produção

Este documento descreve como preparar e fazer deploy da API Mundo Geek em ambiente de produção.

---

## Pré-requisitos para Produção

- Node.js (v16+) instalado no servidor
- PostgreSQL (v12+) em servidor separado
- Docker (opcional, mas recomendado)
- Git para controle de versão
- PM2 ou similar para gerenciar processos

---

## Opção 1: Deployment Direto (Sem Docker)

### 1. Preparar o Servidor

```bash
# Atualizar dependências do sistema
sudo apt-get update
sudo apt-get upgrade -y

# Instalar Node.js (usando NodeSource)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Instalar PostgreSQL
sudo apt-get install -y postgresql postgresql-contrib
```

### 2. Configurar PostgreSQL

```bash
# Acessar PostgreSQL
sudo -u postgres psql

# Criar banco de dados e usuário
CREATE DATABASE mundo_geek;
CREATE USER app_user WITH PASSWORD 'senha_segura_aqui';
ALTER ROLE app_user SET client_encoding TO 'utf8';
ALTER ROLE app_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE app_user SET default_transaction_deferrable TO on;
ALTER ROLE app_user SET default_transaction_read_only TO off;
GRANT ALL PRIVILEGES ON DATABASE mundo_geek TO app_user;
\q
```

### 3. Clonar e Configurar a Aplicação

```bash
# Criar diretório da aplicação
sudo mkdir -p /var/www/mundo-geek-api
sudo chown -R $USER:$USER /var/www/mundo-geek-api
cd /var/www/mundo-geek-api

# Clonar repositório (ou copiar arquivos)
git clone https://seu-repositorio.git .

# Instalar dependências
npm ci --only=production

# Compilar TypeScript
npm run build
```

### 4. Configurar Variáveis de Ambiente

```bash
# Criar arquivo .env em produção
cat > .env << EOF
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=app_user
DB_PASSWORD=senha_segura_aqui
DB_DATABASE=mundo_geek

NODE_ENV=production
PORT=3000
EOF

# Garantir permissões
chmod 600 .env
```

### 5. Instalar PM2 (Process Manager)

```bash
# Instalar PM2 globalmente
npm install -g pm2

# Criar arquivo pm2.config.js
cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [
    {
      name: 'mundo-geek-api',
      script: './dist/server.js',
      instances: 'max',
      exec_mode: 'cluster',
      watch: false,
      env: {
        NODE_ENV: 'production'
      },
      error_file: './logs/err.log',
      out_file: './logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
    }
  ]
};
EOF

# Iniciar aplicação
pm2 start ecosystem.config.js

# Salvar configuração PM2
pm2 save

# Configurar inicialização automática
pm2 startup
```

### 6. Configurar Nginx (Reverse Proxy)

```bash
# Instalar Nginx
sudo apt-get install -y nginx

# Criar configuração
sudo tee /etc/nginx/sites-available/mundo-geek << 'EOF'
upstream mundo_geek_api {
    server 127.0.0.1:3000;
    keepalive 64;
}

server {
    listen 80;
    server_name seu-dominio.com;

    # Redirecionar HTTP para HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name seu-dominio.com;

    # Certificados SSL (usar Let's Encrypt)
    ssl_certificate /etc/letsencrypt/live/seu-dominio.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/seu-dominio.com/privkey.pem;

    # Configurações SSL
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # Logging
    access_log /var/log/nginx/mundo-geek-access.log;
    error_log /var/log/nginx/mundo-geek-error.log;

    # Proxy
    location / {
        proxy_pass http://mundo_geek_api;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF

# Ativar site
sudo ln -s /etc/nginx/sites-available/mundo-geek /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default

# Testar configuração
sudo nginx -t

# Reiniciar Nginx
sudo systemctl restart nginx
```

### 7. Configurar SSL com Let's Encrypt

```bash
# Instalar Certbot
sudo apt-get install -y certbot python3-certbot-nginx

# Obter certificado
sudo certbot certonly --nginx -d seu-dominio.com

# Renovação automática (already enabled)
sudo systemctl status certbot.timer
```

---

## Opção 2: Deployment com Docker

### 1. Construir Imagem Docker

```bash
# Construir imagem
docker build -t mundo-geek-api:latest .

# Ou usar docker-compose
docker-compose build
```

### 2. Usar Docker Compose em Produção

```bash
# Atualizar docker-compose.yml para produção
# Ver arquivo docker-compose.yml

# Iniciar containers
docker-compose up -d

# Verificar status
docker-compose ps

# Ver logs
docker-compose logs -f api
```

### 3. Configurar Nginx com Docker

```bash
# Nginx rodará no host, proxiando para container
# Mesma configuração da opção anterior
# Apenas alterar upstream para:
upstream mundo_geek_api {
    server docker_host:3000;
}
```

---

## Monitoramento e Logs

### Com PM2

```bash
# Ver status
pm2 status

# Ver logs em tempo real
pm2 logs mundo-geek-api

# Ver estatísticas
pm2 monit

# Restartar aplicação
pm2 restart mundo-geek-api

# Parar aplicação
pm2 stop mundo-geek-api
```

### Com Docker

```bash
# Ver logs
docker-compose logs -f api

# Restartar container
docker-compose restart api

# Parar container
docker-compose stop api
```

---

## Backup e Recuperação

### Backup PostgreSQL

```bash
# Backup completo
pg_dump -U app_user -h localhost mundo_geek > backup-$(date +%Y%m%d-%H%M%S).sql

# Backup comprimido
pg_dump -U app_user -h localhost mundo_geek | gzip > backup-$(date +%Y%m%d-%H%M%S).sql.gz

# Agendar backup automático (cron)
# Editar: crontab -e
# Adicionar: 0 2 * * * pg_dump -U app_user mundo_geek | gzip > /backups/backup-$(date +\%Y\%m\%d-\%H\%M\%S).sql.gz
```

### Recuperar de Backup

```bash
# Restaurar banco de dados
psql -U app_user -h localhost mundo_geek < backup-file.sql

# Restaurar arquivo comprimido
gunzip < backup-file.sql.gz | psql -U app_user -h localhost mundo_geek
```

---

## Variáveis de Ambiente em Produção

Exemplo `.env` seguro para produção:

```env
# Banco de Dados
DB_HOST=db.production.rds.amazonaws.com
DB_PORT=5432
DB_USERNAME=app_user
DB_PASSWORD=SENHA_FORTE_MUITO_SEGURA
DB_DATABASE=mundo_geek_prod

# Aplicação
NODE_ENV=production
PORT=3000

# Opcional
LOG_LEVEL=info
CORS_ORIGIN=https://seu-dominio.com
```

---

## Checklist de Produção

- [ ] PostgreSQL instalado e configurado
- [ ] Banco de dados criado e usuário com permissões
- [ ] Aplicação clonada/copiada
- [ ] Dependências instaladas (`npm ci --only=production`)
- [ ] Aplicação compilada (`npm run build`)
- [ ] Arquivo `.env` configurado com senhas seguras
- [ ] PM2 ou Docker configurado
- [ ] Nginx/Reverse Proxy configurado
- [ ] SSL/TLS certificado instalado
- [ ] Firewall configurado (apenas portas necessárias)
- [ ] Backups agendados
- [ ] Monitoramento configurado
- [ ] Health check testado (GET /health)
- [ ] Logs sendo coletados
- [ ] CDN/Cache configurado (opcional)

---

## Performance e Otimizações

### 1. Nginx Caching

```nginx
location ~ ^/api/ {
    # Não cachear APIs por padrão
    proxy_pass http://mundo_geek_api;
}

location ~* ^/(assets|img|css|js)/ {
    # Cachear assets estáticos
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

### 2. Compressão Gzip

```nginx
gzip on;
gzip_types text/plain text/css application/json application/javascript;
gzip_min_length 1024;
```

### 3. Limites de Conexão

```nginx
# Prevenir DDoS
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;

location /api {
    limit_req zone=api burst=20 nodelay;
    proxy_pass http://mundo_geek_api;
}
```

### 4. Connection Pooling PostgreSQL

```typescript
// No arquivo data-source.ts adicionar:
const AppDataSource = new DataSource({
  // ... outras configurações
  extra: {
    max: 10,        // Máximo de conexões
    min: 5,         // Mínimo de conexões
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  }
});
```

---

## Monitoramento com Ferramentas Externas

### Opção 1: New Relic

```bash
# Instalar agent
npm install newrelic

# Criar arquivo newrelic.js na raiz
```

### Opção 2: Datadog

```bash
# Instalar agent
npm install --save dd-trace

# Configurar em server.ts
import tracer from 'dd-trace';
tracer.init();
```

### Opção 3: Sentry

```bash
# Instalar SDK
npm install @sentry/node

# Configurar em server.ts
import * as Sentry from '@sentry/node';
Sentry.init({ dsn: process.env.SENTRY_DSN });
```

---

## Troubleshooting

### Aplicação não inicia

```bash
# Verificar logs
pm2 logs mundo-geek-api

# Verificar conexão com BD
psql -h localhost -U app_user -d mundo_geek -c "SELECT 1;"

# Verificar variáveis de ambiente
cat .env
```

### Alta latência

```bash
# Verificar conexões PostgreSQL
SELECT datname, count(*) FROM pg_stat_activity GROUP BY datname;

# Verificar índices
\d categorias
\d produtos

# Adicionar índices se necessário
CREATE INDEX idx_produtos_categoria ON produtos(categoriaId);
CREATE INDEX idx_produtos_nome ON produtos(nome);
```

### Muita memória sendo usada

```bash
# Limpar PM2
pm2 monit

# Aumentar limite de memória
pm2 start ecosystem.config.js --max-memory-restart 500M

# Verificar memory leaks
node --inspect dist/server.js
```

---

## Comandos Úteis em Produção

```bash
# Status geral
pm2 status

# Reiniciar tudo
pm2 restart all

# Parar tudo
pm2 stop all

# Deletar tudo
pm2 delete all

# Ver variáveis de ambiente
pm2 show mundo-geek-api

# Escalar para mais instâncias
pm2 scale mundo-geek-api 4
```

---

## Próximas Melhorias

1. **CI/CD Pipeline**: GitHub Actions, GitLab CI
2. **Kubernetes**: Orquestração de containers
3. **Redis**: Cache distribuído
4. **Message Queue**: Bull, RabbitMQ
5. **APM**: Application Performance Monitoring
6. **Analytics**: Análise de uso
7. **Autoscaling**: Escalamento automático baseado em carga
8. **Multi-región**: Replicação em múltiplas regiões

---

## Contato e Suporte

Para problemas em produção:
- Verificar logs da aplicação
- Verificar status do PostgreSQL
- Verificar uso de recursos do servidor
- Contactar administrador do servidor

