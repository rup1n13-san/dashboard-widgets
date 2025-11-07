/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import {
  BadRequestException,
  Controller,
  Get,
  Param,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Response } from 'express';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { GithubService } from './github.service';

@Controller('github')
export class GithubController {
  constructor(
    private readonly githubService: GithubService,
    private readonly config: ConfigService,
  ) {}

  /** Redirection vers GitHub OAuth */
  @Get('connect')
  @UseGuards(JwtAuthGuard)
  connectToGithub(@Res() res: Response) {
    const clientId = this.config.get('GITHUB_SERVICE_CLIENT_ID');
    const redirectUri = this.config.get('GITHUB_SERVICE_ACCESS_CALLBACK_URL');
    const url = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=repo_user`;
    return res.redirect(url);
  }

  /** Callback GitHub */
  @Get('callback')
  @UseGuards(JwtAuthGuard)
  async githubCallback(
    @Query('code') code: string,
    @Query('state') state: string,
    @CurrentUser() user: any,
  ) {
    if (!code) throw new BadRequestException('Code manquant dans le callback');

    // Prefer authenticated user from guard, otherwise use state param (we include user id in state)
    const userId = user?.id || state;
    console.log('github callback for userId', userId);
    return this.githubService.handleGithubCallback(code, userId);
  }

  /** recuperer les repos pour l'utilisateur authentifié */
  @Get('repositories')
  async getRepositories(@CurrentUser() user: any) {
    const userId = user?.id;
    return this.githubService.getUserRepositories(userId);
  }

  /** Récupère les commits pour l'utilisateur authentifié */
  @Get('commits')
  async getCommits(@CurrentUser() user: any, @Query('repo') repo: string) {
    if (!repo) throw new BadRequestException('repo est requis');
    const userId = user?.id;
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
  /** Récupère les pull requests pour l'utilisateur authentifié */
  @Get('pulls')
  async getPullRequests(@CurrentUser() user: any, @Query('repo') repo: string) {
    if (!repo) throw new BadRequestException('repo est requis');
    const userId = user?.id;
    return this.githubService.getPullRequests(userId, repo);
  }

  /** Récupère les notifications pour l'utilisateur authentifié */
  @Get('notifications')
  async getNotifications(
    @CurrentUser() user: any,
    @Query('all') all: string,
    @Query('participating') participating: string,
    @Query('since') since: string,
    @Query('before') before: string,
    @Query('page') page: string,
    @Query('per_page') per_page: string,
  ) {
    const userId = user?.id;
    const options: any = {};
    if (all !== undefined) options.all = all === 'true';
    if (participating !== undefined)
      options.participating = participating === 'true';
    if (since) options.since = since;
    if (before) options.before = before;
    if (page) options.page = Number(page);
    if (per_page) options.per_page = Number(per_page);

    return this.githubService.getNotifications(userId, options);
  }
}
