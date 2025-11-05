# 🔐 Guide Complet : Implémenter Auth-MS de A à Z

Je vais te créer un guide **ultra-détaillé** pour implémenter `auth-ms` avec authentification locale + OAuth (Google, GitHub, Microsoft).

---

## 📚 Table des Matières

1. [Architecture & Vue d'Ensemble](#1-architecture--vue-densemble)
2. [Prérequis & Configuration OAuth](#2-prérequis--configuration-oauth)
3. [Initialisation du Projet](#3-initialisation-du-projet)
4. [Configuration Prisma & Base de Données](#4-configuration-prisma--base-de-données)
5. [Module Users (Gestion Utilisateurs)](#5-module-users)
6. [Stratégies Passport](#6-stratégies-passport)
7. [Module Auth (Authentification)](#7-module-auth)
8. [Tests avec Postman](#8-tests-avec-postman)
9. [Intégration avec le Gateway](#9-intégration-avec-le-gateway)
10. [Améliorations & Sécurité](#10-améliorations--sécurité)

---

## 1. Architecture & Vue d'Ensemble

### 🎯 Objectifs

Notre `auth-ms` va gérer :

✅ **Authentification locale** : Register + Login avec email/password
✅ **OAuth2** : Google, GitHub, Microsoft
✅ **JWT** : Génération et validation de tokens
✅ **User Management** : CRUD utilisateurs
✅ **Guards** : Protection des routes

### 📊 Flow d'Authentification

```
┌─────────────┐
│   Client    │
│  (React)    │
└──────┬──────┘
       │
       │ POST /auth/register
       │ POST /auth/login
       │ GET /auth/google
       │
       ▼
┌──────────────────┐
│     Gateway      │
│  (Port 3000)     │
└────────┬─────────┘
         │
         │ Proxy to auth-ms
         │
         ▼
┌──────────────────┐         ┌──────────────┐
│    auth-ms       │────────▶│   MongoDB    │
│  (Port 3002)     │         │   (Prisma)   │
└──────────────────┘         └──────────────┘
         │
         │ Generate JWT
         │
         ▼
┌──────────────────┐
│   Return Token   │
│   to Client      │
└──────────────────┘
```

---

## 2. Prérequis & Configuration OAuth

### A. Créer une Application Google OAuth

1. Va sur [Google Cloud Console](https://console.cloud.google.com/)
2. Crée un nouveau projet : `Dashboard Auth`
3. Active **Google+ API**
4. Va dans **Credentials** → **Create Credentials** → **OAuth 2.0 Client ID**
5. Configure :
   - **Application type** : Web application
   - **Authorized redirect URIs** : `http://localhost:3002/auth/google/callback`
6. Note ton **Client ID** et **Client Secret**

### B. Créer une Application GitHub OAuth

1. Va sur GitHub → Settings → Developer settings → OAuth Apps
2. **New OAuth App**
3. Configure :
   - **Application name** : `Dashboard Auth`
   - **Homepage URL** : `http://localhost:3002`
   - **Authorization callback URL** : `http://localhost:3002/auth/github/callback`
4. Note ton **Client ID** et génère un **Client Secret**

### C. Créer une Application Microsoft Azure AD

1. Va sur [Azure Portal](https://portal.azure.com/)
2. **Azure Active Directory** → **App registrations** → **New registration**
3. Configure :
   - **Name** : `Dashboard Auth`
   - **Redirect URI** : `http://localhost:3002/auth/microsoft/callback`
4. Note :
   - **Application (client) ID**
   - **Directory (tenant) ID**
5. Va dans **Certificates & secrets** → **New client secret**
6. Note le **Client Secret**

---

## 3. Initialisation du Projet

### Étape 1 : Créer le projet NestJS

```bash
# Créer le projet
nest new auth-ms

# Entrer dans le dossier
cd auth-ms
```

### Étape 2 : Installer toutes les dépendances

```bash
# Core dependencies
npm install @nestjs/config @nestjs/jwt @nestjs/passport
npm install passport passport-local passport-jwt
npm install passport-google-oauth20 passport-github2 passport-microsoft
npm install bcrypt class-validator class-transformer
npm install @prisma/client

# Dev dependencies
npm install -D prisma @types/passport-local @types/passport-jwt
npm install -D @types/passport-google-oauth20 @types/passport-github2
npm install -D @types/bcrypt @types/passport-microsoft
```

### Étape 3 : Créer la structure de dossiers

```bash
# Supprimer les fichiers par défaut
rm src/app.controller.ts src/app.service.ts src/app.controller.spec.ts

# Créer l'arborescence
mkdir -p src/common/database
mkdir -p src/common/guards
mkdir -p src/common/strategies
mkdir -p src/auth/dto
mkdir -p src/users
mkdir -p prisma
```

Structure finale :

```
auth-ms/
├── src/
│   ├── common/
│   │   ├── database/
│   │   │   └── prisma.service.ts
│   │   ├── guards/
│   │   │   └── jwt-auth.guard.ts
│   │   └── strategies/
│   │       ├── jwt.strategy.ts
│   │       ├── local.strategy.ts
│   │       ├── google.strategy.ts
│   │       ├── github.strategy.ts
│   │       └── microsoft.strategy.ts
│   ├── auth/
│   │   ├── dto/
│   │   │   ├── register.dto.ts
│   │   │   └── login.dto.ts
│   │   ├── auth.module.ts
│   │   ├── auth.controller.ts
│   │   └── auth.service.ts
│   ├── users/
│   │   ├── users.module.ts
│   │   ├── users.service.ts
│   │   └── users.repository.ts
│   ├── app.module.ts
│   └── main.ts
├── prisma/
│   └── schema.prisma
├── .env
└── package.json
```

---

## 4. Configuration Prisma & Base de Données

### Étape 1 : Initialiser Prisma

```bash
npx prisma init
```

### Étape 2 : Configurer `.env`### Étape 3 : Schema Prisma### Étape 4 : Générer Prisma Client

```bash
npx prisma generate
npx prisma db push
```

### Étape 5 : Service Prisma---

## 5. Module Users (Gestion Utilisateurs)

### Étape 1 : Users Repository### Étape 2 : Users Service### Étape 3 : Users Module---

## 6. Stratégies Passport

### Étape 1 : JWT Strategy### Étape 2 : Local Strategy### Étape 3 : Google Strategy### Étape 4 : GitHub Strategy### Étape 5 : Microsoft Strategy### Étape 6 : JWT Auth Guard---

## 7. Module Auth (Authentification)

### Étape 1 : DTOs### Étape 2 : Auth Service### Étape 3 : Auth Controller### Étape 4 : Auth Module---

## 8. Configuration App Module & Main

### Étape 1 : App Module### Étape 2 : Main.ts---

## 9. Lancer et Tester

### Étape 1 : Build et Démarrage

```bash
# Compiler
npm run build

# Démarrer en mode dev
npm run start:dev
```

Tu devrais voir :
```
✅ [Auth-MS] Prisma connected to MongoDB
🔐 Auth microservice running on: http://localhost:3002
📚 Register: POST http://localhost:3002/auth/register
🔑 Login: POST http://localhost:3002/auth/login
...
```

### Étape 2 : Tests avec Postman

#### Test 1 : Register (Local)

```
POST http://localhost:3002/auth/register

Body (JSON):
{
  "email": "john@example.com",
  "username": "John Doe",
  "password": "password123"
}
```

**Réponse attendue :**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "673f4a5b8c9d1e2f3a4b5c6d",
    "email": "john@example.com",
    "username": "John Doe",
    "isAdmin": false,
    "provider": "local"
  }
}
```

#### Test 2 : Login (Local)

```
POST http://localhost:3002/auth/login

Body (JSON):
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Réponse :** Même format que register

#### Test 3 : Get Current User

```
GET http://localhost:3002/auth/me

Headers:
Authorization: Bearer <ton_access_token>
```

**Réponse :**
```json
{
  "user": {
    "id": "673f4a5b8c9d1e2f3a4b5c6d",
    "email": "john@example.com",
    "username": "John Doe",
    "isAdmin": false
  }
}
```

#### Test 4 : Google OAuth

1. Ouvre dans ton navigateur :
```
http://localhost:3002/auth/google
```

2. Autorise l'app Google
3. Tu es redirigé vers :
```
http://localhost:8080/auth/callback?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

4. Le frontend peut récupérer le token depuis l'URL

#### Test 5 : Validate Token (Pour autres microservices)

```
POST http://localhost:3002/auth/validate

Body (JSON):
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Réponse :**
```json
{
  "valid": true,
  "user": {
    "id": "673f4a5b8c9d1e2f3a4b5c6d",
    "email": "john@example.com",
    "username": "John Doe",
    "isAdmin": false
  }
}
```

---

## 10. Collection Postman Complète---

## 11. 📝 Checklist Finale

### Fichiers créés
- ✅ `prisma/schema.prisma`
- ✅ `.env` configuré
- ✅ `src/common/database/prisma.service.ts`
- ✅ `src/common/guards/jwt-auth.guard.ts`
- ✅ `src/common/strategies/jwt.strategy.ts`
- ✅ `src/common/strategies/local.strategy.ts`
- ✅ `src/common/strategies/google.strategy.ts`
- ✅ `src/common/strategies/github.strategy.ts`
- ✅ `src/common/strategies/microsoft.strategy.ts`
- ✅ `src/users/users.repository.ts`
- ✅ `src/users/users.service.ts`
- ✅ `src/users/users.module.ts`
- ✅ `src/auth/dto/register.dto.ts`
- ✅ `src/auth/dto/login.dto.ts`
- ✅ `src/auth/auth.service.ts`
- ✅ `src/auth/auth.controller.ts`
- ✅ `src/auth/auth.module.ts`
- ✅ `src/app.module.ts`
- ✅ `src/main.ts`

### Tests réussis
- ✅ Register → Token généré
- ✅ Login → Token généré
- ✅ `/auth/me` → User retourné
- ✅ Google OAuth → Token généré
- ✅ GitHub OAuth → Token généré
- ✅ Microsoft OAuth → Token généré
- ✅ Validate token → User validé

---

## 12. 🐛 Troubleshooting

### Erreur : "Google OAuth failed"
- Vérifie que `GOOGLE_CLIENT_ID` et `GOOGLE_CLIENT_SECRET` sont corrects
- Vérifie que l'URL de callback est exactement : `http://localhost:3002/auth/google/callback`

### Erreur : "User already exists"
- Normal si tu essaies de register deux fois avec le même email
- Utilise `/auth/login` pour te connecter

### Erreur : "Invalid token"
- Le token a peut-être expiré (7 jours par défaut)
- Regénère un nouveau token en te reconnectant

---

## 13. 🎯 Prochaines Étapes

Tu as maintenant un `auth-ms` complet ! Tu peux :

1. **Intégrer avec le Gateway** pour centraliser l'auth
2. **Ajouter Email Verification** (envoyer un email de confirmation)
3. **Ajouter Password Reset** (forgot password flow)
4. **Ajouter Refresh Tokens** (pour des sessions plus longues)
5. **Ajouter Rate Limiting** (avec Redis)
6. **Créer le Frontend** React pour consommer ces APIs

Veux-tu que je te fasse un guide pour l'une de ces étapes ? 🚀



user.repository.ts
// src/users/users.repository.ts

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/database/prisma.service';
import { User } from '@prisma/client';

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    email: string;
    username: string;
    password?: string;
    provider?: string;
    providerId?: string;
  }): Promise<User> {
    return this.prisma.user.create({ data });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async findByProvider(provider: string, providerId: string): Promise<User | null> {
    return this.prisma.user.findFirst({
      where: {
        provider,
        providerId,
      },
    });
  }

  async update(id: string, data: Partial<User>): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<User> {
    return this.prisma.user.delete({ where: { id } });
  }
}
*********************************************************
user.repository.ts
// src/users/users.repository.ts

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/database/prisma.service';
import { User } from '@prisma/client';

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    email: string;
    username: string;
    password?: string;
    provider?: string;
    providerId?: string;
  }): Promise<User> {
    return this.prisma.user.create({ data });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async findByProvider(provider: string, providerId: string): Promise<User | null> {
    return this.prisma.user.findFirst({
      where: {
        provider,
        providerId,
      },
    });
  }

  async update(id: string, data: Partial<User>): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<User> {
    return this.prisma.user.delete({ where: { id } });
  }
}
*************************************************
jwt strategy
// src/common/strategies/jwt.strategy.ts

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../../users/users.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private configService: ConfigService,
    private usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  async validate(payload: any) {
    const user = await this.usersService.findById(payload.sub);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Return user object that will be attached to request
    return {
      id: user.id,
      email: user.email,
      username: user.username,
      isAdmin: user.isAdmin,
    };
  }
}
**************************************
local.strategy
// src/common/strategies/local.strategy.ts

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';
import { UsersService } from '../../users/users.service';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy, 'local') {
  constructor(private usersService: UsersService) {
    super({
      usernameField: 'email', // Use email instead of username
      passwordField: 'password',
    });
  }

  async validate(email: string, password: string): Promise<any> {
    const user = await this.usersService.validateUser(email, password);

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return user;
  }
}
****************************************
google.strategy
// src/common/strategies/google.strategy.ts

import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../../users/users.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(
    private configService: ConfigService,
    private usersService: UsersService,
  ) {
    super({
      clientID: configService.get<string>('GOOGLE_CLIENT_ID'),
      clientSecret: configService.get<string>('GOOGLE_CLIENT_SECRET'),
      callbackURL: configService.get<string>('GOOGLE_CALLBACK_URL'),
      scope: ['email', 'profile'],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: any,
    done: VerifyCallback,
  ): Promise<any> {
    const { id, emails, displayName, photos } = profile;

    const email = emails[0].value;
    const username = displayName || email.split('@')[0];

    try {
      const user = await this.usersService.findOrCreateOAuthUser(
        'google',
        id,
        email,
        username,
      );

      done(null, user);
    } catch (error) {
      done(error, false);
    }
  }
}
*******************************************************
microsoft.strategy
// src/common/strategies/microsoft.strategy.ts

import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback } from 'passport-microsoft';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../../users/users.service';

@Injectable()
export class MicrosoftStrategy extends PassportStrategy(Strategy, 'microsoft') {
  constructor(
    private configService: ConfigService,
    private usersService: UsersService,
  ) {
    super({
      clientID: configService.get<string>('MICROSOFT_CLIENT_ID'),
      clientSecret: configService.get<string>('MICROSOFT_CLIENT_SECRET'),
      callbackURL: configService.get<string>('MICROSOFT_CALLBACK_URL'),
      scope: ['user.read'],
      tenant: configService.get<string>('MICROSOFT_TENANT_ID') || 'common',
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: any,
    done: VerifyCallback,
  ): Promise<any> {
    const { id, emails, displayName } = profile;

    const email = emails && emails[0] ? emails[0].value : `${id}@microsoft.local`;
    const username = displayName || email.split('@')[0];

    try {
      const user = await this.usersService.findOrCreateOAuthUser(
        'microsoft',
        id,
        email,
        username,
      );

      done(null, user);
    } catch (error) {
      done(error, false);
    }
  }
}
***********************************
jwt-auth guard
// src/common/guards/jwt-auth.guard.ts

import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Observable } from 'rxjs';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
    return super.canActivate(context);
  }
}
******************************************
register.dto
// src/auth/dto/register.dto.ts

import { IsEmail, IsString, MinLength, MaxLength } from 'class-validator';

export class RegisterDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(3)
  @MaxLength(50)
  username: string;

  @IsString()
  @MinLength(6)
  @MaxLength(100)
  password: string;
}
*******************************************
auth.service.ts
// src/auth/auth.service.ts

import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { User } from '@prisma/client';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * Register a new local user
   */
  async register(registerDto: RegisterDto) {
    const user = await this.usersService.createLocalUser(
      registerDto.email,
      registerDto.username,
      registerDto.password,
    );

    return this.generateAuthResponse(user);
  }

  /**
   * Login with email/password
   */
  async login(user: User) {
    return this.generateAuthResponse(user);
  }

  /**
   * OAuth login (called after successful OAuth validation)
   */
  async oauthLogin(user: User) {
    return this.generateAuthResponse(user);
  }

  /**
   * Generate JWT token and return auth response
   */
  private generateAuthResponse(user: User) {
    const payload = {
      sub: user.id,
      email: user.email,
      username: user.username,
      isAdmin: user.isAdmin,
    };

    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        isAdmin: user.isAdmin,
        provider: user.provider,
      },
    };
  }

  /**
   * Validate JWT token and return user
   */
  async validateToken(token: string) {
    try {
      const payload = this.jwtService.verify(token);
      const user = await this.usersService.findById(payload.sub);
      
      if (!user) {
        return null;
      }

      return {
        id: user.id,
        email: user.email,
        username: user.username,
        isAdmin: user.isAdmin,
      };
    } catch (error) {
      return null;
    }
  }
}
*****************************************************auth.controller.ts
// src/auth/auth.controller.ts

import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Req,
  Res,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Register a new user (local)
   */
  @Post('register')
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  /**
   * Login with email/password (local)
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard('local'))
  async login(@Req() req: any) {
    return this.authService.login(req.user);
  }

  /**
   * Get current authenticated user
   */
  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMe(@Req() req: any) {
    return {
      user: req.user,
    };
  }

  /**
   * Google OAuth - Initiate
   */
  @Get('google')
  @UseGuards(AuthGuard('google'))
  async googleAuth() {
    // Redirects to Google
  }

  /**
   * Google OAuth - Callback
   */
  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleAuthCallback(@Req() req: any, @Res() res: Response) {
    const authResponse = await this.authService.oauthLogin(req.user);
    const frontendUrl = this.configService.get<string>('FRONTEND_URL');
    
    // Redirect to frontend with token
    res.redirect(`${frontendUrl}/auth/callback?token=${authResponse.accessToken}`);
  }

  /**
   * GitHub OAuth - Initiate
   */
  @Get('github')
  @UseGuards(AuthGuard('github'))
  async githubAuth() {
    // Redirects to GitHub
  }

  /**
   * GitHub OAuth - Callback
   */
  @Get('github/callback')
  @UseGuards(AuthGuard('github'))
  async githubAuthCallback(@Req() req: any, @Res() res: Response) {
    const authResponse = await this.authService.oauthLogin(req.user);
    const frontendUrl = this.configService.get<string>('FRONTEND_URL');
    
    res.redirect(`${frontendUrl}/auth/callback?token=${authResponse.accessToken}`);
  }

  /**
   * Microsoft OAuth - Initiate
   */
  @Get('microsoft')
  @UseGuards(AuthGuard('microsoft'))
  async microsoftAuth() {
    // Redirects to Microsoft
  }

  /**
   * Microsoft OAuth - Callback
   */
  @Get('microsoft/callback')
  @UseGuards(AuthGuard('microsoft'))
  async microsoftAuthCallback(@Req() req: any, @Res() res: Response) {
    const authResponse = await this.authService.oauthLogin(req.user);
    const frontendUrl = this.configService.get<string>('FRONTEND_URL');
    
    res.redirect(`${frontendUrl}/auth/callback?token=${authResponse.accessToken}`);
  }

  /**
   * Validate token (for other microservices)
   */
  @Post('validate')
  async validateToken(@Body('token') token: string) {
    const user = await this.authService.validateToken(token);
    
    if (!user) {
      return { valid: false };
    }

    return {
      valid: true,
      user,
    };
  }
}

************************************************************
auth.module
// src/auth/auth.module.ts

import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UsersModule } from '../users/users.module';
import { JwtStrategy } from '../common/strategies/jwt.strategy';
import { LocalStrategy } from '../common/strategies/local.strategy';
import { GoogleStrategy } from '../common/strategies/google.strategy';
import { GithubStrategy } from '../common/strategies/github.strategy';
import { MicrosoftStrategy } from '../common/strategies/microsoft.strategy';

@Module({
  imports: [
    UsersModule,
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: configService.get<string>('JWT_EXPIRES_IN'),
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtStrategy,
    LocalStrategy,
    GoogleStrategy,
    GithubStrategy,
    MicrosoftStrategy,
  ],
  exports: [AuthService],
})
export class AuthModule {} 
***************************************************
app.module
// src/app.module.ts

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PrismaService } from './common/database/prisma.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    AuthModule,
    UsersModule,
  ],
  providers: [PrismaService],
})
export class AppModule {}

**********************************************
main.ts
// src/main.ts

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS
  app.enableCors({
    origin: [
      'http://localhost:3000', // Gateway
      'http://localhost:8080', // Frontend
    ],
    credentials: true,
  });

  // Enable validation pipes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = process.env.PORT || 3002;
  await app.listen(port);

  console.log(`🔐 Auth microservice running on: http://localhost:${port}`);
  console.log(`📚 Register: POST http://localhost:${port}/auth/register`);
  console.log(`🔑 Login: POST http://localhost:${port}/auth/login`);
  console.log(`🌐 Google OAuth: GET http://localhost:${port}/auth/google`);
  console.log(`🐙 GitHub OAuth: GET http://localhost:${port}/auth/github`);
  console.log(`🪟 Microsoft OAuth: GET http://localhost:${port}/auth/microsoft`);
}

bootstrap();