import {
  Controller,
  Get,
  Query,
  Req,
  Res,
  BadRequestException,
  Param,
} from '@nestjs/common';
import { GithubService } from './github.service';
import { ConfigService } from '@nestjs/config';
import type { Response, Request } from 'express';

@Controller('github')
export class GithubController {
  constructor(
    private readonly githubService: GithubService,
    private readonly config: ConfigService,
  ) {}

  /** Redirection vers GitHub OAuth */
  @Get('connect')
  async connectToGithub(@Res() res: Response) {
    const clientId = this.config.get('GITHUB_CLIENT_ID');
    const redirectUri = this.config.get('GITHUB_CALLBACK_URL');
    const url = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=repo user`;
    return await res.redirect(url);
  }

  /** Callback GitHub */
  @Get('callback')
  async githubCallback(@Query('code') code: string, @Req() req: Request) {
    if (!code) throw new BadRequestException('Code manquant dans le callback');

    const userId = 'req.user.id';
    return this.githubService.handleGithubCallback(code, userId);
  }

  /**recuperer les repos */
  @Get('repositories')
  async getRepositories(@Req() req: Request) {
    const userId = 'req.user.id';
    return this.githubService.getUserRepositories(userId);
  }

  /** Récupère les commits */
  @Get('commits')
  async getCommits(@Req() req: Request, @Query('repo') repo: string) {
    if (!repo) throw new BadRequestException('repo est requis');
    const userId = 'req.user.id';
    return this.githubService.getLastCommits(userId, repo);
  }

  // recuperer les repos de n'omprte quel user
  @Get('repositories/:username')
  async getRepositoriesAny(@Param('username') username: string) {
    if (!username) {
      throw new BadRequestException('username is required');
    }
    return await this.githubService.getRepositoriesAnyUser(username);
  }
  /** Récupère les pull requests */
  @Get('pulls')
  async getPullRequests(@Req() req: Request, @Query('repo') repo: string) {
    if (!repo) throw new BadRequestException('repo est requis');
    const userId = 'req.user.id';
    return this.githubService.getPullRequests(userId, repo);
  }
}
