import {
  Controller,
  Get,
  Query,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { GithubService } from './github.service';
import { ConfigService } from '@nestjs/config';
import type { Response } from 'express';

@Controller('github')
export class GithubController {
  constructor(
    private githubService: GithubService,
    private readonly config: ConfigService,
  ) {}

  @Get('repositories')
  async getRepositories(@Query('username') username: string) {
    if (!username) {
      throw new BadRequestException('username is required');
    }
    return await this.githubService.getUserRepositories(username);
  }

  @Get('commits')
  async getCommits(@Query('owner') owner: string, @Query('repo') repo: string) {
    if (!owner || !repo) {
      throw new BadRequestException('owner et repo sont requis');
    }
    return this.githubService.getLastCommits(owner, repo);
  }

  @Get('pulls')
  async getPullRequests(
    @Query('owner') owner: string,
    @Query('repo') repo: string,
  ) {
    if (!owner || !repo) {
      throw new BadRequestException('owner and repo are required');
    }
    return this.githubService.getPullRequests(owner, repo);
  }
}
