# Imagem da API (usada pelo docker-compose e para deploy em Render/Railway)
FROM node:22-slim
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY prisma ./prisma
RUN npx prisma generate
COPY src ./src
EXPOSE 3000
# aplica as migrations e inicia o servidor
CMD ["sh", "-c", "npx prisma migrate deploy && node src/server.js"]
