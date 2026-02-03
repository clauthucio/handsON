FROM node:18-alpine

WORKDIR /app

# Copiar package.json e package-lock.json
COPY package*.json ./

# Instalar dependências
RUN npm ci --only=production

# Copiar código compilado
COPY dist ./dist

# Expor porta
EXPOSE 3000

# Iniciar aplicação
CMD ["node", "dist/server.js"]
