/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { HttpService } from '@nestjs/axios';
import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class GithubService {
  private readonly baseUrl = 'https://api.github.com';
  constructor(
    private readonly prisma: PrismaService,
    private readonly http: HttpService,
    private readonly config: ConfigService,
  ) {}

  /** Gestion OAuth */
  async handleGithubCallback(code: string, userId: string) {
    try {
      const clientId = this.config.get('GITHUB_SERVICE_CLIENT_ID');
      const clientSecret = this.config.get('GITHUB_SERVICE_CLIENT_SECRET');

      const tokenResponse = await firstValueFrom(
        this.http.post(
          'https://github.com/login/oauth/access_token',
          {
            client_id: clientId,
            client_secret: clientSecret,
            code,
          },
          { headers: { Accept: 'application/json' } },
        ),
      );
      //console.log(tokenResponse);
      const accessToken = tokenResponse.data.access_token;
      if (!accessToken) throw new Error('No access token returned');

      return this.saveConnexion(userId, accessToken);
    } catch (error) {
      throw new BadRequestException(`Erreur OAuth GitHub : ${error.message}`);
    }
  }

  /** Sauvegarde la connexion */
  async saveConnexion(userId: string, accessToken: string) {
    const service = await this.prisma.service.findUnique({
      where: { name: 'github' },
    });
    if (!service)
      throw new InternalServerErrorException('Service GitHub introuvable');

    return this.prisma.serviceConnection.upsert({
      where: {
        userId_serviceId: {
          userId,
          serviceId: service.id,
        },
      },
      update: {
        accessToken,
        updatedAt: new Date(),
      },
      create: {
        userId,
        serviceId: service.id,
        accessToken,
      },
    });
  }

  /**recuperer la connexion du user */
  private async getUserToken(userId: string): Promise<string> {
    const connection = await this.prisma.serviceConnection.findFirst({
      where: { userId, service: { name: 'github' } },
      include: { service: true },
    });
    if (!connection?.accessToken)
      throw new BadRequestException('Utilisateur non connecté à GitHub');
    return connection.accessToken;
  }

  /** recuperer les repos l'user connecté */
  async getUserRepositories(userId: string) {
    console.log('Fetching repositories for user:', userId);
    const token = await this.getUserToken(userId);

    const response = await firstValueFrom(
      this.http.get(`${this.baseUrl}/user/repos`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
    );

    return response.data.map((repo: any) => ({
      name: repo.name,
      description: repo.description,
      url: repo.html_url,
      language: repo.language,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      updatedAt: repo.updated_at,
    }));
  }

  /** recuperer derniers commits */
  async getLastCommits(userId: string, repo: string) {
    const token = await this.getUserToken(userId);

    const userResponse = await firstValueFrom(
      this.http.get(`${this.baseUrl}/user`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
    );

    const owner = userResponse.data.login;

    const response = await firstValueFrom(
      this.http.get(`${this.baseUrl}/repos/${owner}/${repo}/commits`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
    );

    return response.data.map((commit: any) => ({
      message: commit.commit.message,
      author: commit.commit.author.name,
      date: commit.commit.author.date,
      url: commit.html_url,
    }));
  }

  // recuperer les repos de n'mporte que user
  async getRepositoriesAnyUser(username: string) {
    try {
      const url = `${this.baseUrl}/users/${username}/repos`;
      const response = await firstValueFrom(this.http.get(url));
      return response.data.map((repo) => ({
        name: repo.name,
        description: repo.description,
        url: repo.html_url,
        language: repo.language,
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        updatedAt: repo.updated_at,
      }));
    } catch (error) {
      throw new BadRequestException(
        `Impossible to get the GitHub repos: ${error.message}`,
      );
    }
  }

  //   recuperer les derniers commits de n'importe quel user

  async getLastCommitsAnyUser(owner: string, repo: string) {
    try {
      const url = `${this.baseUrl}/repos/${owner}/${repo}/commits`;
      const response = await firstValueFrom(this.http.get(url));
      return response.data.map((commit) => ({
        message: commit.commit.message,
        author: commit.commit.author.name,
        date: commit.commit.author.date,
        url: commit.html_url,
      }));
    } catch (error) {
      throw new BadRequestException(
        `Impossible to get the commits : ${error.message}`,
      );
    }
  }
  /**recuperer les pull requests */
  async getPullRequests(userId: string, repo: string) {
    const token = await this.getUserToken(userId);

    const userResponse = await firstValueFrom(
      this.http.get(`${this.baseUrl}/user`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
    );

    const owner = userResponse.data.login;

    const response = await firstValueFrom(
      this.http.get(`${this.baseUrl}/repos/${owner}/${repo}/pulls`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
    );

    return response.data.map((pr: any) => ({
      title: pr.title,
      user: pr.user.login,
      url: pr.html_url,
      state: pr.state,
      createdAt: pr.created_at,
    }));
  }

  /** Récupère les notifications de l'utilisateur authentifié */
  async getNotifications(
    userId: string,
    options?: {
      all?: boolean;
      participating?: boolean;
      since?: string;
      before?: string;
      page?: number;
      per_page?: number;
    },
  ) {
    console.log('Getting notifications for user:', userId);
    const token = await this.getUserToken(userId);
    console.log('Got GitHub token:', token?.slice(0, 10) + '...');

    const params: Record<string, any> = {};
    if (options?.all !== undefined) params.all = options.all;
    if (options?.participating !== undefined)
      params.participating = options.participating;
    if (options?.since) params.since = options.since;
    if (options?.before) params.before = options.before;
    if (options?.page) params.page = options.page;
    if (options?.per_page) params.per_page = options.per_page;

    const response = await firstValueFrom(
      this.http.get(`${this.baseUrl}/notifications`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github+json',
        },
        params,
      }),
    );

    // Return simplified shape
    return response.data.map((n: any) => ({
      id: n.id,
      repository: n.repository?.full_name || n.repository?.name,
      subject: n.subject?.title,
      type: n.subject?.type,
      unread: n.unread,
      updatedAt: n.updated_at,
      url: n.url,
    }));
  }
}
