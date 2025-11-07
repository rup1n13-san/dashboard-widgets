/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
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

  /** Get GitHub OAuth URL - PROTECTED */
  @Get('connect')
  @UseGuards(JwtAuthGuard)
  connectToGithub(@CurrentUser() user: any) {
    const clientId = this.config.get('GITHUB_SERVICE_CLIENT_ID');
    const redirectUri = this.config.get('GITHUB_SERVICE_ACCESS_CALLBACK_URL');

    // Encode userId securely in state
    const state = Buffer.from(
      JSON.stringify({
        userId: user?.id,
        timestamp: Date.now(),
      }),
    ).toString('base64');

    const url = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=repo user notifications&state=${state}`;

    return { url };
  }

  /** Callback GitHub - NO AUTH GUARD */
  @Get('callback')
  async githubCallback(
    @Query('code') code: string,
    @Query('state') state: string,
    @Res() res: Response,
  ) {
    try {
      if (!code) throw new BadRequestException('Code manquant');
      if (!state) throw new BadRequestException('State manquant');

      // Decode and validate state
      const decoded = JSON.parse(Buffer.from(state, 'base64').toString());
      const userId = decoded.userId;
      const timestamp = decoded.timestamp;

      // Validate timestamp (10 minutes max)
      if (Date.now() - timestamp > 10 * 60 * 1000) {
        throw new BadRequestException('Session expirée, veuillez réessayer');
      }

      if (!userId) throw new BadRequestException('User ID manquant');

      // Save connection
      await this.githubService.handleGithubCallback(code, userId);

      // Redirect to frontend with success
      const frontendUrl =
        this.config.get('FRONTEND_URL') || 'http://localhost:5173';
      return res.redirect(`${frontendUrl}/?github_connected=true`);
    } catch (error) {
      console.error('GitHub callback error:', error);
      const frontendUrl =
        this.config.get('FRONTEND_URL') || 'http://localhost:5173';
      return res.redirect(
        `${frontendUrl}/?github_error=${encodeURIComponent(error.message)}`,
      );
    }
  }

  /** Get repositories - PROTECTED */
  @Get('repositories')
  @UseGuards(JwtAuthGuard)
  async getRepositories(@CurrentUser() user: any) {
    return this.githubService.getUserRepositories(user?.id);
  }

  /** Get commits - PROTECTED */
  @Get('commits')
  @UseGuards(JwtAuthGuard)
  async getCommits(@CurrentUser() user: any, @Query('repo') repo: string) {
    if (!repo) throw new BadRequestException('repo est requis');
    return this.githubService.getLastCommits(user?.id, repo);
  }

  /** Get repositories for any user - PUBLIC */
  @Get('repositories/:username')
  async getRepositoriesAny(@Param('username') username: string) {
    if (!username) throw new BadRequestException('username is required');
    return this.githubService.getRepositoriesAnyUser(username);
  }

  /** Get pull requests - PROTECTED */
  @Get('pulls')
  @UseGuards(JwtAuthGuard)
  async getPullRequests(@CurrentUser() user: any, @Query('repo') repo: string) {
    if (!repo) throw new BadRequestException('repo est requis');
    return this.githubService.getPullRequests(user?.id, repo);
  }

  /** Get notifications - PROTECTED */
  @Get('notifications')
  @UseGuards(JwtAuthGuard)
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
