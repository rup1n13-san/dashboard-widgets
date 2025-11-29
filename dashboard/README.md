# Dashboard — Application Web Personnalisable

## 📋 Description du Projet

Ce projet est une application web de type **Dashboard** (inspirée de Netvibes) permettant aux utilisateurs de créer un tableau de bord personnalisé avec des widgets provenant de différents services.

L'application fullstack est composée de :

- **Backend** : API REST NestJS située dans `server/` (authentification, gestion des services, widgets et intégrations tierces)
- **Frontend** : Application React + Vite située dans `client/` (interface utilisateur interactive et responsive)

### Fonctionnalités Principales

- ✅ **Authentification** : Inscription/connexion classique (email/password) + OAuth2 (Google, GitHub)
- ✅ **Gestion des Services** : Connexion à des services tiers (GitHub, Trello, etc.)
- ✅ **Widgets Configurables** : Ajout, configuration et suppression de widgets personnalisés
- ✅ **Rafraîchissement Automatique** : Timer pour mettre à jour les données des widgets
- ✅ **Dashboard Personnalisable** : Déplacement et organisation des widgets selon vos besoins

## 🎯 Services et Widgets Disponibles

### 1. **Weather Service** (Service Public - Sans connexion requise)

**Description** : Affiche les données météorologiques en temps réel.

**Widgets disponibles :**
- **Current Weather** : Température et conditions actuelles pour une ville donnée
- **Weather Forecast** : Prévisions météo sur plusieurs jours

**Paramètres de configuration :**
- `city` (string) : Nom de la ville

---

### 2. **GitHub Service** (Service Privé - OAuth2 requis)

**Description** : Intégration avec GitHub pour afficher les informations de vos dépôts et notifications.

**Widgets disponibles :**
- **User Repositories** : Liste de vos dépôts GitHub avec statistiques (stars, forks, langage)
- **Last Commits** : Affiche les derniers commits d'un dépôt
- **Pull Requests** : Liste des pull requests ouvertes
- **Notifications** : Affiche vos notifications GitHub non lues

**Paramètres de configuration :**
- `repo` (string) : Nom du dépôt (pour commits et pull requests)
- `username` (string) : Nom d'utilisateur GitHub (optionnel pour repos publics)

**Connexion** : OAuth2 via `/github/connect`

---

### 3. **Trello Service** (Service Privé - OAuth requis)

**Description** : Intégration avec Trello pour gérer vos tableaux et cartes.

**Widgets disponibles :**
- **Trello Boards** : Liste de vos tableaux Trello
- **Trello Cards** : Affiche les cartes d'un tableau spécifique

**Paramètres de configuration :**
- `boardId` (string) : ID du tableau Trello

**Connexion** : OAuth via `/trello/connect`

---

### 4. **ZenQuotes Service** (Service Public)

**Description** : Affiche des citations inspirantes aléatoires.

**Widgets disponibles :**
- **Random Quote** : Citation aléatoire avec auteur

**Paramètres de configuration :**
- Aucun paramètre requis
- Rafraîchissement automatique configurable

**Note** : Chaque widget affiche une citation différente grâce au système de pool de citations.

---

### 5. **Google Search Service** (Service Public)

**Description** : Effectue des recherches Google et affiche les résultats.

**Widgets disponibles :**
- **Search Results** : Affiche les résultats de recherche pour une requête

**Paramètres de configuration :**
- `query` (string) : Termes de recherche
- `num` (number) : Nombre de résultats (optionnel, défaut: 10)

---

## 🔧 Guide d'Exécution

Objectif de cette section : expliquer comment lancer le projet en local, et fournir toutes les commandes Docker utiles pour la dockerisation (développement & production).

## Ports utilisés

- Backend (NestJS) : 8080 (configuré via `PORT` dans l'environnement). Le serveur lit `process.env.PORT`.
- Frontend (Vite dev server) : 5173 (port par défaut de Vite). Le conteneur front expose et écoute sur 5173.

## Structure importante

- `server/` : code source NestJS, `package.json`, `prisma/`, `prisma/seed.ts`, etc.
- `client/` : code source React (Vite), `package.json`, `vite.config.js`, etc.
- `docker-compose.yml` (à la racine `dashboard/`) : compose pour lancer `server` et `client` en développement.

> Remarque sécurité : ne commitez jamais de secrets dans le dépôt public. Le projet contient un fichier `server/.env` local ; remplacez les valeurs sensibles par des placeholders, ou mieux, utilisez un secret manager.

## Pré-requis

- Docker et Docker Compose (ou le plugin `docker compose`) installés localement.
- Node/npm installés uniquement si vous voulez exécuter le projet hors conteneur.

## Lancer en mode développement (Docker)

Le compose fourni lance :

- le backend en image construite depuis `server/Dockerfile`, avec `PORT=8080` exposé;
- le frontend en mode développement (Vite) depuis `client/Dockerfile`, exposé sur le port 5173 et monté en volume pour hot-reload.

Commande depuis le dossier `dashboard/` :

```zsh
cd dashboard
# (optionnel) transmettre le fichier .env du serveur au runtime
# vous pouvez utiliser --env-file si vous conservez vos secrets dans server/.env
docker compose --env-file ./server/.env up --build
```

Accès :

- Frontend : http://localhost:5173
- Backend : http://localhost:8080

Pour arrêter et supprimer les conteneurs :

```zsh
docker compose down
```

Voir les logs en direct :

```zsh
docker compose logs -f
```

Reconstruire les images (force rebuild) :

```zsh
docker compose build --no-cache
docker compose up -d
```

## Lancer uniquement le backend (Docker)

1) Build de l'image :

```zsh
docker build -t dashboard-server ./server
```

2) Lancer le container (lecture du `.env`) :

```zsh
docker run --env-file ./server/.env -p 8080:8080 --name dashboard-server dashboard-server
```

Arrêter et supprimer :

```zsh
docker rm -f dashboard-server
```

## Lancer uniquement le frontend en dev (Docker)

Le Dockerfile du client démarre le serveur Vite en écoutant sur `0.0.0.0:5173` pour être accessible depuis l'hôte.

1) Build (optionnel, pour vérifier l'image) :

```zsh
docker build -t dashboard-client ./client
```

2) Lancer :

```zsh
docker run -p 5173:5173 --name dashboard-client -v $(pwd)/client:/usr/src/app:cached dashboard-client
```

Remarque : le montage du volume permet le hot-reload. Si vous préférez une image immuable (production), utilisez la section suivante.

## Déploiement production (suggestion)

Pour la production, il est recommandé :

- de construire le frontend (`npm run build`) et de servir les fichiers statiques via un serveur NGINX ou un CDN ;
- de lancer le backend dans un container Node en environnement `production`, et d'utiliser une base de données externe (managed) avec des secrets fournis via variables d'environnement ou un secret store.

Exemple de commandes pour un build front prod (hors compose fourni) :

```zsh
# depuis client/
npm ci
npm run build

# builder une image nginx servant le contenu de dist/ (exemple manuel):
docker build -f client/Dockerfile.prod -t dashboard-client-prod ./client
```

Si vous souhaitez, je peux ajouter un `Dockerfile.prod` pour le frontend (build + nginx) et un `docker-compose.prod.yml` prêt à déployer.

## Variables d'environnement importantes

Le backend attend plusieurs variables (exemples non exhaustifs) :

- DATABASE_URL
- PORT (ici nous utilisons 8080 dans Docker)
- FRONTEND_URL / FRONT_URL
- EMAIL_USER / EMAIL_PASSWORD
- OAuth keys (GOOGLE_CLIENT_ID, GITHUB_CLIENT_ID, ...)

Ne stockez pas ces valeurs dans un dépôt public. Utilisez `server/.env` en local, et en production utilisez des secrets.

## Dépannage courant

- `zsh: command not found: docker-compose` : utilisez `docker compose` (plugin) ou installez docker-compose v1.
- Erreur de port occupé : vérifiez que 8080 et 5173 ne sont pas déjà utilisés (kill le processus ou changez le mapping dans `docker-compose.yml`).
- Front inaccessible depuis l'hôte : assurez-vous que Vite est lancé avec `--host 0.0.0.0` (c'est déjà configuré dans le Dockerfile/compose).
- Erreurs liées à Prisma / base de données : assurez-vous que `DATABASE_URL` est correctement défini et accessible depuis le container (possiblement via réseau Docker ou variable d'environnement).

## Commandes utiles recapitulatives

```zsh
# Lancer tout en mode dev (compose) en lisant le .env serveur
cd dashboard
docker compose --env-file ./server/.env up --build

# Stop
docker compose down

# Logs
docker compose logs -f

# Rebuild
docker compose build --no-cache && docker compose up -d

# Lancer seulement le backend (exemple)
docker build -t dashboard-server ./server
docker run --env-file ./server/.env -p 8080:8080 dashboard-server

# Lancer seulement le frontend en dev
docker build -t dashboard-client ./client
docker run -p 5173:5173 -v $(pwd)/client:/usr/src/app:cached dashboard-client
```

## À propos des secrets
