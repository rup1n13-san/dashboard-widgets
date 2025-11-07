import { Controller, Get, Query, Param, Req, Res, BadRequestException } from '@nestjs/common';
import { GithubService } from './github.service';
import { ConfigService } from '@nestjs/config';
import type { Response, Request } from 'express';
import type { AuthenticatedRequest } from 'src/auth/types';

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
    return res.redirect(url);
  }

  /** Callback GitHub */
  @Get('callback')
  async githubCallback(@Query('code') code: string, @Req() req: AuthenticatedRequest) {
    if (!code) throw new BadRequestException('Code manquant dans le callback');
    const userId = req.user.id; // tu as déjà l’auth de ta plateforme
    return this.githubService.handleGithubCallback(code, userId);
  }

  /** Widget 1: dépôts de l’utilisateur connecté */
  @Get('repositories')
  async getRepositories(@Req() req: AuthenticatedRequest) {
    const userId = req.user.id;
    return this.githubService.getUserRepositories(userId);
  }

  /** Widget 2: dépôts publics d’un username GitHub */
  @Get('repositories/:username')
  async getRepositoriesAny(@Param('username') username: string) {
    if (!username) throw new BadRequestException('username est requis');
    return this.githubService.getRepositoriesAnyUser(username);
  }
}

// import {
//   Controller,
//   Get,
//   Query,
//   Req,
//   Res,
//   Param,
//   BadRequestException,
// } from '@nestjs/common';
// import { GithubService } from './github.service';
// import { ConfigService } from '@nestjs/config';
// import type { Response, Request } from 'express';

// @Controller('github')
// export class GithubController {
//   constructor(
//     private readonly githubService: GithubService,
//     private readonly config: ConfigService,
//   ) {}

//   /** 1 redirection GitHub */
//   @Get('connect')
//   async connect(@Res() res: Response) {
//     const clientId = this.config.get('GITHUB_CLIENT_ID');
//     const redirectUri = this.config.get('GITHUB_CALLBACK_URL');
//     const url = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=repo user`;
//     return res.redirect(url);
//   }

//   /** 2 callback after login GitHub */
//   @Get('callback')
//   async callback(@Query('code') code: string, @Req() req: Request) {
//     if (!code) {
//       throw new BadRequestException('Code OAuth manquant');
//     }
//     const userId = req.user?.id;
//     return this.githubService.handleGithubCallback(code, userId);
//   }

//   /** Widget 1 : repos de l’utilisateur connecté */
//   @Get('repositories')
//   async getRepositories(@Req() req: Request) {
//     const userId = req.user?.id;
//     return this.githubService.getUserRepositories(userId);
//   }

//   /** Widget 1 : commits du user connecté */
//   @Get('commits')
//   async getCommits(@Req() req: Request, @Query('repo') repo: string) {
//     if (!repo) throw new BadRequestException('Paramètre repo requis');
//     const userId = req.user?.id;
//     return this.githubService.getLastCommits(userId, repo);
//   }

//   /** Widget 2 : repos publics d’un autre utilisateur */
//   @Get('user/:username/repositories')
//   async getRepositoriesAny(@Param('username') username: string) {
//     if (!username) throw new BadRequestException('Nom d’utilisateur requis');
//     return this.githubService.getRepositoriesAnyUser(username);
//   }
// }
