import { Injectable,BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class GithubService {
        private readonly baseUrl = 'https://api.github.com';

        constructor(
            private readonly prisma: PrismaService,
            private redonly http: HttpService,
            private  httpService: HttpService) {}

            // savec ou mettre à jour la connexion d'un user

            async saveConnexion(
                userId: string,
                accessToken: string,
                refreshToken?: string,
            ){
                const service = await this.prisma.prismaClient.service.findUnique({
                    where: { name: 'github' },
                });
                if(!service)
                    throw new InternalServerErrorException('Service Github not found');
                // correction de la syntaxe pour mongo
                return this.prisma.serviceConnection.upsert({
                    where: {
                        userId_servicId: {
                            userId: userId,
                            serviceId: service.id,
                        },
                    },
                    update: {
                        accessToken,
                        refreshToken,
                        updatedAt: new Date(),
                    },
                    create:{
                        userId,
                        serviceId: service.id,
                        accessToken,
                        refreshToken,
                    },
                });
            }

            // recuperer les repos de l'user 
        async getUserRepositories(username: string) {
            try {
            const url = `${this.baseUrl}/users/${username}/repos`;
            const response = await firstValueFrom(this.httpService.get(url));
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
            throw new BadRequestException(`Impossible to get the GitHub repos: ${error.message}`);
            }
        }

        async getLastCommits(owner: string, repo: string) {
            try {
            const url = `${this.baseUrl}/repos/${owner}/${repo}/commits`;
            const response = await firstValueFrom(this.httpService.get(url));
            return response.data.map((commit) => ({
                message: commit.commit.message,
                author: commit.commit.author.name,
                date: commit.commit.author.date,
                url: commit.html_url,

            }));
            } catch (error) {
            throw new BadRequestException(`Impossible to get the commits : ${error.message}`);
            }
        }

        async getPullRequests(owner: string, repo: string) {
            try {
            const url = `${this.baseUrl}/repos/${owner}/${repo}/pulls`;
            const response = await firstValueFrom(this.httpService.get(url));
            return response.data.map((pr) => ({
                title: pr.title,
                user: pr.user.login,
                url: pr.html_url,
                state: pr.state,
                createdAt: pr.created_at,
            }));
            } catch (error) {
            throw new BadRequestException(`Impossible de récupérer les pull requests : ${error.message}`);
            }
        }
}
