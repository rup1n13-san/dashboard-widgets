# 🎯 Guide Complet : Implémenter le Module GitHub de A à Z

Je vais te faire un **walkthrough détaillé, étape par étape**, avec toutes les ressources nécessaires pour que tu puisses reproduire exactement ce qu'on a fait.

---

## 📚 Table des Matières

1. [Prérequis & Installation](#1-prérequis--installation)
2. [Configuration Initiale du Projet](#2-configuration-initiale-du-projet)
3. [Setup de la Base de Données (Prisma + MongoDB)](#3-setup-de-la-base-de-données)
4. [Services Communs (Encryption, Guards)](#4-services-communs)
5. [Création du Module GitHub - Étape par Étape](#5-création-du-module-github)
6. [Test Manuel avec Postman/Thunder Client](#6-test-manuel)
7. [Intégration du Scheduler (BullMQ)](#7-scheduler-bullmq)
8. [Troubleshooting & FAQ](#8-troubleshooting)

---

## 1. Prérequis & Installation

### A. Logiciels Requis

```bash
# Node.js (version 18+)
node --version  # doit afficher v18.x ou plus

# npm ou yarn
npm --version

# Docker & Docker Compose (pour MongoDB + Redis)
docker --version
docker-compose --version

# Git (optionnel mais recommandé)
git --version
```

### B. Créer un Compte GitHub OAuth App

1. Va sur **GitHub** → Settings → Developer settings
2. Clique sur **OAuth Apps** → **New OAuth App**
3. Remplis :
   - **Application name**: `Dashboard Dev`
   - **Homepage URL**: `http://localhost:3001`
   - **Authorization callback URL**: `http://localhost:3001/github/callback`
4. Note ton **Client ID** et génère un **Client Secret**

---

## 2. Configuration Initiale du Projet

### Étape 1 : Créer le projet NestJS

```bash
# Installer NestJS CLI globalement
npm install -g @nestjs/cli

# Créer le projet
nest new connectors-ms

# Choisir npm comme package manager
# Entrer dans le dossier
cd connectors-ms
```

### Étape 2 : Installer toutes les dépendances

```bash
# Dépendances principales
npm install @nestjs/config @nestjs/axios @nestjs/jwt @nestjs/passport
npm install @prisma/client @nestjs/bullmq bullmq ioredis
npm install passport passport-jwt axios rxjs
npm install class-validator class-transformer

# Dépendances de développement
npm install -D prisma @types/passport-jwt @types/node typescript
```

### Étape 3 : Créer la structure de dossiers

```bash
# Supprimer les fichiers de base
rm src/app.controller.ts src/app.service.ts src/app.controller.spec.ts

# Créer l'arborescence
mkdir -p src/common/database
mkdir -p src/common/services
mkdir -p src/common/guards
mkdir -p src/common/types
mkdir -p src/modules/github/widgets
mkdir -p src/widgets
mkdir -p src/about
mkdir -p src/scheduler
mkdir -p prisma
```

Ton projet doit ressembler à ça :

```
connectors-ms/
├── src/
│   ├── common/
│   │   ├── database/
│   │   ├── services/
│   │   ├── guards/
│   │   └── types/
│   ├── modules/
│   │   └── github/
│   │       └── widgets/
│   ├── widgets/
│   ├── about/
│   ├── scheduler/
│   ├── app.module.ts
│   └── main.ts
├── prisma/
├── package.json
└── tsconfig.json
```

---

## 3. Setup de la Base de Données

### Étape 1 : Lancer MongoDB avec Docker

Crée un fichier `docker-compose.yml` **à la racine du projet** :Démarre les conteneurs :

```bash
docker-compose up -d

# Vérifier que tout tourne
docker ps
```

### Étape 2 : Initialiser Prisma

```bash
# Initialiser Prisma
npx prisma init
```

Cela crée :
- `prisma/schema.prisma`
- `.env`

### Étape 3 : Configurer le `.env`

Ouvre `.env` et remplace tout par :

```bash
# Database
DATABASE_URL="***REMOVED***"

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# Encryption (génère une clé de 64 caractères hexa)
ENCRYPTION_KEY=***REMOVED***

# GitHub OAuth
GITHUB_CLIENT_ID=***REMOVED***
GITHUB_CLIENT_SECRET=***REMOVED***
GITHUB_REDIRECT_URI=http://localhost:3001/github/callback

# JWT (pour auth-ms plus tard)
JWT_SECRET=***REMOVED***

# App
PORT=3001
CLIENT_HOST=http://localhost:3000
```

**⚠️ Génère une vraie clé de chiffrement :**

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Étape 4 : Créer le Schema Prisma

Remplace tout le contenu de `prisma/schema.prisma` par le code de l'artifact `prisma_schema` que j'ai créé plus haut.

### Étape 5 : Générer le Client Prisma

```bash
npx prisma generate
npx prisma db push
```

Si tout va bien, tu verras :
```
✔ Generated Prisma Client
🚀 Your database is now in sync with your Prisma schema
```

---

## 4. Services Communs

### Étape 1 : Types communs

Crée `src/common/types/widget.types.ts` avec le contenu de l'artifact `widget_types`.

### Étape 2 : Service Prisma

Crée `src/common/database/prisma.service.ts` :### Étape 3 : Service de Chiffrement

Crée `src/common/services/encryption.service.ts` avec le contenu de l'artifact `encryption_service`.

### Étape 4 : Guard JWT (pour protéger les routes)

Crée `src/common/guards/jwt-auth.guard.ts` :Installe `jsonwebtoken` :

```bash
npm install jsonwebtoken
npm install -D @types/jsonwebtoken
```

---

## 5. Création du Module GitHub - Étape par Étape

### 📁 Vue d'ensemble

On va créer **6 fichiers** dans l'ordre suivant :

1. `github.constants.ts` → Métadonnées des widgets
2. `github.service.ts` → Appels API GitHub
3. `github-oauth.service.ts` → Gestion OAuth
4. `widgets/list-repos.widget.ts` → Widget 1
5. `widgets/create-repo.widget.ts` → Widget 2
6. `github.controller.ts` → Endpoints
7. `github.module.ts` → Module NestJS

---

### Étape 1 : Métadonnées (`github.constants.ts`)

Crée `src/modules/github/github.constants.ts` avec le contenu de l'artifact `github_constants`.

**💡 Ce que ça fait :**
- Déclare les métadonnées des 2 widgets GitHub
- Définit les paramètres configurables (visibility, sort, etc.)
- Sera utilisé par `/about.json` pour lister les widgets disponibles

---

### Étape 2 : Service API GitHub (`github.service.ts`)

Crée `src/modules/github/github.service.ts` avec le contenu de l'artifact `github_service`.

**💡 Ce que ça fait :**
- Fait les vrais appels HTTP à l'API GitHub
- Méthode `listRepos()` : récupère les repos de l'utilisateur
- Méthode `createRepo()` : crée un nouveau repo
- Utilise le token OAuth pour s'authentifier

---

### Étape 3 : Service OAuth (`github-oauth.service.ts`)

Crée `src/modules/github/github-oauth.service.ts` avec le contenu de l'artifact `github_oauth_service`.

**💡 Ce que ça fait :**
- `getAuthUrl()` : génère l'URL pour connecter GitHub
- `handleCallback()` : reçoit le code OAuth, l'échange contre un token
- Stocke le token **chiffré** dans MongoDB
- `getAccessToken()` : récupère et déchiffre le token

---

### Étape 4 : Widget Liste Repos (`list-repos.widget.ts`)

Crée `src/modules/github/widgets/list-repos.widget.ts` avec le contenu de l'artifact `list_repos_widget`.

**💡 Ce que ça fait :**
- Implémente l'interface `WidgetExecutor`
- Méthode `execute()` : appelle `githubService.listRepos()`
- C'est ici qu'on met la logique spécifique du widget

---

### Étape 5 : Widget Créer Repo (`create-repo.widget.ts`)

Crée `src/modules/github/widgets/create-repo.widget.ts` avec le contenu de l'artifact `create_repo_widget`.

**💡 Ce que ça fait :**
- Même principe que `list-repos`
- Appelle `githubService.createRepo()`

---

### Étape 6 : Controller (`github.controller.ts`)

Crée `src/modules/github/github.controller.ts` avec le contenu de l'artifact `github_controller`.

**💡 Ce que ça fait :**
- Route `GET /github/connect` : initie la connexion OAuth
- Route `GET /github/callback` : reçoit le callback de GitHub
- Route `GET /github/disconnect` : déconnecte GitHub

---

### Étape 7 : Module (`github.module.ts`)

Crée `src/modules/github/github.module.ts` avec le contenu de l'artifact `github_module`.

**💡 Ce que ça fait :**
- Déclare tous les services et widgets
- Importe `HttpModule` pour les appels HTTP
- Exporte les widgets pour qu'ils soient utilisables ailleurs

---

## 6. Module Widgets (Gestion Centralisée)

### Étape 1 : Service Widgets

Crée `src/widgets/widgets.service.ts` avec le contenu de l'artifact `widgets_service`.

**💡 Ce que ça fait :**
- Map tous les widgets disponibles
- Méthode `createInstance()` : créer une instance de widget
- Méthode `refreshWidget()` : exécuter un widget et sauvegarder le résultat
- Méthode `deleteInstance()` : supprimer une instance

---

### Étape 2 : Controller Widgets

Crée `src/widgets/widgets.controller.ts` avec le contenu de l'artifact `widgets_controller`.

**💡 Ce que ça fait :**
- `POST /widgets/instances` : créer un widget
- `GET /widgets/instances` : lister mes widgets
- `GET /widgets/instances/:id` : voir un widget
- `DELETE /widgets/instances/:id` : supprimer un widget
- `POST /widgets/instances/:id/refresh` : rafraîchir manuellement

---

### Étape 3 : Module Widgets

Crée `src/widgets/widgets.module.ts` :---

## 7. Module About (Endpoint `/about.json`)

### Étape 1 : Controller

Crée `src/about/about.controller.ts` avec le contenu de l'artifact `about_controller`.

### Étape 2 : Module

Crée `src/about/about.module.ts` :---

## 8. Configuration du Module Principal

### Étape 1 : Modifier `app.module.ts`

Remplace tout le contenu de `src/app.module.ts` par l'artifact `app_module` (mais **commente les modules non créés**) :### Étape 2 : Modifier `main.ts`---

## 9. Lancer et Tester

### Étape 1 : Build et démarrage

```bash
# Compiler le projet
npm run build

# Démarrer en mode dev (avec hot reload)
npm run start:dev
```

Tu devrais voir :
```
✅ Prisma connected to MongoDB
🚀 Connectors microservice running on: http://localhost:3001
📚 About endpoint: http://localhost:3001/about/json
```

### Étape 2 : Tester `/about.json`

Ouvre ton navigateur ou Postman :

```
GET http://localhost:3001/about/json
```

Tu devrais recevoir :

```json
{
  "client": {
    "host": "http://localhost:3000"
  },
  "server": {
    "current_time": 1699123456789,
    "services": [
      {
        "name": "github",
        "displayName": "GitHub",
        "description": "Manage your GitHub repositories",
        "requiresOAuth": true,
        "widgets": [
          {
            "id": "github.list_repos",
            "name": "List Repositories",
            "description": "Display all your GitHub repositories",
            "params": [...]
          },
          {
            "id": "github.create_repo",
            "name": "Create Repository",
            ...
          }
        ]
      }
    ]
  }
}
```

✅ **Si tu vois ça, c'est bon !**

---

## 10. Test du Flow OAuth (Sans Auth-MS)

Pour tester **sans avoir créé auth-ms**, on va simuler un JWT manuellement.

### Étape 1 : Créer un JWT de test

Crée un fichier `test-jwt.js` à la racine :```bash
node test-jwt.js
```

Copie le token généré.

### Étape 2 : Tester la connexion GitHub

**Dans Postman / Thunder Client / Insomnia :**

```
GET http://localhost:3001/github/connect

Headers:
Authorization: Bearer <ton_token_copié>
```

**Réponse attendue :**
```json
{
  "authUrl": "https://github.com/login/oauth/authorize?client_id=...&redirect_uri=...&scope=repo,user&state=abc123..."
}
```

### Étape 3 : Ouvrir l'URL dans le navigateur

1. Copie l'URL `authUrl` reçue
2. Ouvre-la dans ton navigateur
3. GitHub te demande d'autoriser l'app
4. Clique "Authorize"
5. Tu es redirigé vers `http://localhost:3001/github/callback?code=...&state=...`

**Réponse :**
```json
{
  "success": true,
  "message": "GitHub connected successfully"
}
```

### Étape 4 : Vérifier dans MongoDB

```bash
# Ouvrir Prisma Studio
npx prisma studio
```

Ou avec MongoDB Compass connecté sur `mongodb://admin:password123@localhost:27017`

Tu devrais voir :
- Table `service_connections` avec une entrée pour GitHub
- Le token chiffré stocké

---

## 11. Tester les Widgets

### Étape 1 : Créer une instance de widget

```
POST http://localhost:3001/widgets/instances

Headers:
Authorization: Bearer <ton_token>

Body (JSON):
{
  "type": "github.list_repos",
  "config": {
    "visibility": "all",
    "sort": "updated",
    "limit": 5
  },
  "refreshRate": 300
}
```

**Réponse :**
```json
{
  "id": "673f5a6b8c9d1e2f3a4b5c7e",
  "userId": "673f4a5b8c9d1e2f3a4b5c6d",
  "type": "github.list_repos",
  "config": {
    "visibility": "all",
    "sort": "updated",
    "limit": 5
  },
  "refreshRate": 300,
  "lastData": null,
  "lastFetchedAt": null,
  "createdAt": "2024-11-21T10:30:00.000Z",
  "updatedAt": "2024-11-21T10:30:00.000Z"
}
```

### Étape 2 : Rafraîchir le widget

```
POST http://localhost:3001/widgets/instances/673f5a6b8c9d1e2f3a4b5c7e/refresh

Headers:
Authorization: Bearer <ton_token>
```

**Réponse :**
```json
[
  {
    "id": 123456789,
    "name": "my-awesome-repo",
    "full_name": "username/my-awesome-repo",
    "description": "A cool project",
    "private": false,
    "html_url": "https://github.com/username/my-awesome-repo",
    "stars": 42,
    "forks": 7,
    "language": "TypeScript",
    "updated_at": "2024-11-20T15:30:00Z"
  },
  ...
]
```

### Étape 3 : Lister tous mes widgets

```
GET http://localhost:3001/widgets/instances

Headers:
Authorization: Bearer <ton_token>
```

Tu verras toutes tes instances avec leurs dernières données.

---

## 12. Scheduler BullMQ (Optionnel mais Recommandé)

### Étape 1 : Créer le Processor

Crée `src/scheduler/widget-refresh.processor.ts` avec le contenu de l'artifact `widget_refresh_processor`.

### Étape 2 : Créer le Module

Crée `src/scheduler/scheduler.module.ts` avec le contenu de l'artifact `scheduler_module`.

### Étape 3 : Ajouter dans `app.module.ts`

```typescript
import { BullModule } from '@nestjs/bullmq';
import { SchedulerModule } from './scheduler/scheduler.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT) || 6379,
      },
    }),
    GithubModule,
    WidgetsModule,
    AboutModule,
    SchedulerModule, // ⬅️ Ajouter ici
  ],
  ...
})
```

### Étape 4 : Modifier `widgets.service.ts`

Ajoute dans le constructor :

```typescript
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

constructor(
  private readonly prisma: PrismaService,
  private readonly encryption: EncryptionService,
  private readonly listReposWidget: ListReposWidget,
  private readonly createRepoWidget: CreateRepoWidget,
  @InjectQueue('widget-refresh') private widgetQueue: Queue, // ⬅️ Ajouter
) {
  this.widgetExecutors.set('github.list_repos', this.listReposWidget);
  this.widgetExecutors.set('github.create_repo', this.createRepoWidget);
}
```

Ajoute une méthode `scheduleRefresh()` :

```typescript
async scheduleRefresh(instanceId: string, userId: string, delaySeconds: number) {
  await this.widgetQueue.add(
    'refresh',
    { instanceId, userId },
    {
      delay: delaySeconds * 1000,
      jobId: `widget-${instanceId}`,
      removeOnComplete: true,
    },
  );
}
```

Modifie `createInstance()` pour auto-scheduler :

```typescript
async createInstance(userId: string, type: string, config: any, refreshRate: number) {
  if (!this.widgetExecutors.has(type)) {
    throw new NotFoundException(`Widget type "${type}" not found`);
  }

  const instance = await this.prisma.widgetInstance.create({
    data: { userId, type, config, refreshRate },
  });

  // Scheduler le premier refresh immédiatement
  await this.scheduleRefresh(instance.id, userId, 0);

  return instance;
}
```

Modifie `refreshWidget()` pour re-scheduler :

```typescript
async refreshWidget(instanceId: string, userId: string) {
  // ... code existant ...

  // Update instance
  await this.prisma.widgetInstance.update({
    where: { id: instance.id },
    data: { lastData: data, lastFetchedAt: new Date() },
  });

  // Re-scheduler le prochain refresh
  await this.scheduleRefresh(instanceId, userId, instance.refreshRate);

  return data;
}
```

---

## 13. 📝 Checklist Finale

Vérifie que tu as bien tout :

### Fichiers créés
- ✅ `prisma/schema.prisma`
- ✅ `.env` configuré
- ✅ `src/common/types/widget.types.ts`
- ✅ `src/common/database/prisma.service.ts`
- ✅ `src/common/services/encryption.service.ts`
- ✅ `src/common/guards/jwt-auth.guard.ts`
- ✅ `src/modules/github/github.constants.ts`
- ✅ `src/modules/github/github.service.ts`
- ✅ `src/modules/github/github-oauth.service.ts`
- ✅ `src/modules/github/github.controller.ts`
- ✅ `src/modules/github/github.module.ts`
- ✅ `src/modules/github/widgets/list-repos.widget.ts`
- ✅ `src/modules/github/widgets/create-repo.widget.ts`
- ✅ `src/widgets/widgets.service.ts`
- ✅ `src/widgets/widgets.controller.ts`
- ✅ `src/widgets/widgets.module.ts`
- ✅ `src/about/about.controller.ts`
- ✅ `src/about/about.module.ts`
- ✅ `src/app.module.ts`
- ✅ `src/main.ts`
- ✅ `docker-compose.yml`

### Services qui tournent
- ✅ MongoDB sur port 27017
- ✅ Redis sur port 6379
- ✅ NestJS sur port 3001

### Tests réussis
- ✅ `GET /about/json` → Liste des services
- ✅ `GET /github/connect` → URL OAuth
- ✅ Flow OAuth complet → Token stocké
- ✅ `POST /widgets/instances` → Widget créé
- ✅ `POST /widgets/instances/:id/refresh` → Données GitHub

---

## 14. 🚀 Ressources & Documentation

### Documentation Officielle
- **NestJS** : https://docs.nestjs.com/
- **Prisma** : https://www.prisma.io/docs
- **BullMQ** : https://docs.bullmq.io/
- **GitHub API** : https://docs.github.com/en/rest
- **OAuth 2.0** : https://oauth.net/2/

### Tutoriels Recommandés
- NestJS Fundamentals : https://www.youtube.com/watch?v=GHTA143_b-s
- Prisma with MongoDB : https://www.prisma.io/docs/getting-started/setup-prisma/start-from-scratch/mongodb-typescript-mongodb
- OAuth 2.0 Explained : https://www.youtube.com/watch?v=996OiexHze0

### Outils
- **Postman** : https://www.postman.com/downloads/
- **MongoDB Compass** : https://www.mongodb.com/products/compass
- **Redis Insight** : https://redis.com/redis-enterprise/redis-insight/

---

## 15. 🐛 Troubleshooting

### Erreur : "Cannot connect to MongoDB"

```bash
# Vérifier que Docker tourne
docker ps

# Redémarrer MongoDB
docker-compose restart mongodb

# Vérifier les logs
docker logs dashboard-mongodb-dev
```

### Erreur : "ENCRYPTION_KEY must be 64 hex characters"

```bash
# Générer une nouvelle clé
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Copier dans .env
```

### Erreur : "GitHub OAuth failed"

- Vérifie que ton `GITHUB_CLIENT_ID` et `CLIENT_SECRET` sont corrects
- Vérifie que l'URL de callback dans GitHub OAuth App est exactement : `http://localhost:3001/github/callback`

### Erreur : "Widget not found"

- Vérifie que le widget est bien enregistré dans `widgets.service.ts` :
```typescript
this.widgetExecutors.set('github.list_repos', this.listReposWidget);
```

---

## 16. 🎯 Prochaines Étapes

Maintenant que GitHub fonctionne, tu peux :

1. **Créer YouTube** en copiant la structure GitHub
2. **Créer StackOverflow** (pareil)
3. **Créer Weather** (sans OAuth, plus simple)
4. **Implémenter Auth-MS** pour la vraie authentification
5. **Créer le Gateway** pour centraliser
6. **Créer le Frontend React** pour consommer les APIs

Veux-tu que je te fasse un guide similaire pour un autre service (YouTube ou Weather) ? 🚀