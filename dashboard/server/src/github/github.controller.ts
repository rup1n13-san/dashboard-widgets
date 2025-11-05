import { Controller, Get, Query, BadRequestException } from '@nestjs/common';
import { GithubService } from './github.service';

@Controller('github')
export class GithubController {
    constructor(private githubService: GithubService) {}

    @Get('repositories')
    async getRepositories(@Query('username') username: string) {
        if (!username) {
        throw new BadRequestException('Le nom d’utilisateur GitHub est requis');
        }
        return this.githubService.getUserRepositories(username);
    }

    @Get('commits')
    async getCommits(@Query('owner') owner: string, @Query('repo') repo: string) {
        if (!owner || !repo) {
        throw new BadRequestException('owner et repo sont requis');
        }
        return this.githubService.getLastCommits(owner, repo);
    }

    @Get('pulls')
    async getPullRequests(@Query('owner') owner: string, @Query('repo') repo: string) {
        if (!owner || !repo) {
        throw new BadRequestException('owner et repo sont requis');
        }
        return this.githubService.getPullRequests(owner, repo);
    }
}
