FROM node:22-alpine AS builder

WORKDIR /usr/src/app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

FROM node:22-alpine

WORKDIR /usr/src/app
ENV NODE_ENV=production
ENV PORT=8080

# Installer uniquement les dépendances de production
COPY package*.json ./
RUN npm install --omit=dev --no-audit --no-fund

# Copier les fichiers nécessaires
COPY --from=builder /usr/src/app/dist ./dist
COPY --from=builder /usr/src/app/prisma ./prisma

EXPOSE 8080

CMD ["node", "dist/main"]
