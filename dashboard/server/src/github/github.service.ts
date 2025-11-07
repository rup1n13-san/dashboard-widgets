import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class GithubService {
  private readonly baseUrl = 'https://api.github.com';

  constructor(
    private readonly prisma: PrismaService,
    private readonly http: HttpService,
    private readonly config: ConfigService,
  ) {}

  /** Gestion OAuth: échange code -> token et sauvegarde */
  async handleGithubCallback(code: string, userId: string) {
    try {
      const clientId = this.config.get('GITHUB_CLIENT_ID');
      const clientSecret = this.config.get('GITHUB_CLIENT_SECRET');

      const tokenResponse = await firstValueFrom(
        this.http.post(
          'https://github.com/login/oauth/access_token',
          { client_id: clientId, client_secret: clientSecret, code },
          { headers: { Accept: 'application/json' } },
        ),
      );

      const accessToken = tokenResponse.data.access_token;
      if (!accessToken) throw new Error('No access token returned');

      return this.saveConnexion(userId, accessToken);
    } catch (error) {
      throw new BadRequestException(`Erreur OAuth GitHub : ${error.message}`);
    }
  }

  /** Sauvegarde la connexion */
  async saveConnexion(userId: string, accessToken: string) {
    const service = await this.prisma.service.findUnique({ where: { name: 'github' } });
    if (!service) throw new InternalServerErrorException('Service GitHub introuvable');

    return this.prisma.serviceConnection.upsert({
      where: { userId_serviceId: { userId, serviceId: service.id } },
      update: { accessToken, updatedAt: new Date() },
      create: { userId, serviceId: service.id, accessToken },
    });
  }

  /** Récupérer le token GitHub pour l’utilisateur connecté */
  private async getUserToken(userId: string): Promise<string> {
    const connection = await this.prisma.serviceConnection.findFirst({
      where: { userId, service: { name: 'github' } },
      include: { service: true },
    });
    if (!connection?.accessToken) throw new BadRequestException('Utilisateur non connecté à GitHub');
    return connection.accessToken;
  }

  /** Widgets */
  async getUserRepositories(userId: string) {
    const token = await this.getUserToken(userId);
    const response = await firstValueFrom(
      this.http.get(`${this.baseUrl}/user/repos`, { headers: { Authorization: `Bearer ${token}` } }),
    );
    return (response.data as any[]).map((repo) => ({
      name: repo.name,
      description: repo.description,
      url: repo.html_url,
      language: repo.language,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      updatedAt: repo.updated_at,
    }));
  }

  async getRepositoriesAnyUser(username: string) {
    const response = await firstValueFrom(this.http.get(`${this.baseUrl}/users/${username}/repos`));
    return (response.data as any[]).map((repo) => ({
      name: repo.name,
      description: repo.description,
      url: repo.html_url,
      language: repo.language,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      updatedAt: repo.updated_at,
    }));
  }
}

// import {
//   BadRequestException,
//   Injectable,
//   InternalServerErrorException,
// } from '@nestjs/common';
// import { HttpService } from '@nestjs/axios';
// import { firstValueFrom } from 'rxjs';
// import { PrismaService } from '../prisma/prisma.service';
// import { ConfigService } from '@nestjs/config';

// @Injectable()
// export class GithubService {
//   private readonly baseUrl = 'https://api.github.com';

//   constructor(
//     private readonly prisma: PrismaService,
//     private readonly http: HttpService,
//     private readonly config: ConfigService,
//   ) {}

//   /** Étape 1 : Callback OAuth */
//   async handleGithubCallback(code: string, userId: string) {
//     try {
//       const clientId = this.config.get<string>('GITHUB_CLIENT_ID');
//       const clientSecret = this.config.get<string>('GITHUB_CLIENT_SECRET');

//       const tokenResponse = await firstValueFrom(
//         this.http.post(
//           'https://github.com/login/oauth/access_token',
//           { client_id: clientId, client_secret: clientSecret, code },
//           { headers: { Accept: 'application/json' } },
//         ),
//       );

//       const accessToken = tokenResponse.data.access_token;
//       if (!accessToken) {
//         throw new BadRequestException('Aucun access token reçu de GitHub');
//       }

//       await this.saveConnexion(userId, accessToken);
//       return { message: 'Connexion GitHub réussie ' };
//     } catch (error) {
//       throw new BadRequestException(`Erreur OAuth GitHub : ${error.message}`);
//     }
//   }

//   /** Sauvegarde ou met à jour la connexion GitHub */
//   private async saveConnexion(userId: string, accessToken: string) {
//     const service = await this.prisma.service.findUnique({
//       where: { name: 'github' },
//     });

//     if (!service) {
//       throw new InternalServerErrorException('Service GitHub introuvable');
//     }

//     await this.prisma.serviceConnection.upsert({
//       where: { userId_serviceId: { userId, serviceId: service.id } },
//       update: { accessToken, updatedAt: new Date() },
//       create: { userId, serviceId: service.id, accessToken },
//     });
//   }

//   /** Récupère le token d’un utilisateur */
//   private async getUserToken(userId: string): Promise<string> {
//     const connection = await this.prisma.serviceConnection.findFirst({
//       where: { userId, service: { name: 'github' } },
//       include: { service: true },
//     });

//     if (!connection?.accessToken) {
//       throw new BadRequestException('Utilisateur non connecté à GitHub');
//     }

//     return connection.accessToken;
//   }

//   /** 🔹 Repos de l’utilisateur connecté */
//   async getUserRepositories(userId: string) {
//     const token = await this.getUserToken(userId);

//     const response = await firstValueFrom(
//       this.http.get(`${this.baseUrl}/user/repos`, {
//         headers: { Authorization: `Bearer ${token}` },
//       }),
//     );

//     return response.data.map((repo: any) => ({
//       name: repo.name,
//       description: repo.description,
//       url: repo.html_url,
//       language: repo.language,
//       stars: repo.stargazers_count,
//       forks: repo.forks_count,
//       updatedAt: repo.updated_at,
//     }));
//   }

//   /** 🔹 Derniers commits du user connecté sur un repo */
//   async getLastCommits(userId: string, repo: string) {
//     const token = await this.getUserToken(userId);

//     const userResponse = await firstValueFrom(
//       this.http.get(`${this.baseUrl}/user`, {
//         headers: { Authorization: `Bearer ${token}` },
//       }),
//     );
//     const owner = userResponse.data.login;

//     const commitsResponse = await firstValueFrom(
//       this.http.get(`${this.baseUrl}/repos/${owner}/${repo}/commits`, {
//         headers: { Authorization: `Bearer ${token}` },
//       }),
//     );

//     return commitsResponse.data.map((commit: any) => ({
//       message: commit.commit.message,
//       author: commit.commit.author.name,
//       date: commit.commit.author.date,
//       url: commit.html_url,
//     }));
//   }

//   /** 🔹 Repos publics d’un autre utilisateur */
//   async getRepositoriesAnyUser(username: string) {
//     try {
//       const response = await firstValueFrom(
//         this.http.get(`${this.baseUrl}/users/${username}/repos`),
//       );

//       return response.data.map((repo: any) => ({
//         name: repo.name,
//         description: repo.description,
//         url: repo.html_url,
//         language: repo.language,
//         stars: repo.stargazers_count,
//         forks: repo.forks_count,
//         updatedAt: repo.updated_at,
//       }));
//     } catch (error) {
//       throw new BadRequestException(
//         `Impossible de récupérer les dépôts : ${error.message}`,
//       );
//     }
//   }
// }
