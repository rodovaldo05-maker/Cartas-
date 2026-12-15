# ECLIPSE — Duelo dos Naipes: imagem do servidor (cliente servido pelo próprio servidor)
FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY shared ./shared
COPY server ./server
COPY client ./client
COPY assets ./assets
RUN mkdir -p /app/server/data && chown -R node:node /app/server/data
USER node
# Banco SQLite (quando DATABASE_URL não é definido) fica aqui: monte um volume para não perder dados.
VOLUME ["/app/server/data"]
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||8080)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "--no-warnings", "server/index.js"]
