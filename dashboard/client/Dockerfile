FROM node:22-alpine

WORKDIR /usr/src/app

# Installer dépendances
COPY package*.json ./
RUN npm install --network-timeout=100000
RUN npm ci --cache .npm-cache


# Copier le code source
COPY . .

EXPOSE 5173

# Exécuter le serveur de développement Vite
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]
