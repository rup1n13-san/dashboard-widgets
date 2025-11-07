import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Res,
  InternalServerErrorException,
} from '@nestjs/common';
import { TrelloService } from './trello.service';
import { ConfigService } from '@nestjs/config';
import type { Response } from 'express';

@Controller('trello')
export class TrelloController {
  constructor(
    private readonly trelloService: TrelloService,
    private readonly config: ConfigService,
  ) {}

  // 🔹 Redirige l'utilisateur vers Trello pour autorisation
  // Trello renverra le token dans le fragment URL (e.g., #token=...). Le frontend doit capturer ce fragment.
  @Get('connect')
  async connect(@Res() res: Response) {
    const key = this.config.get('TRELLO_CLIENT_ID');
    const callbackUrl = this.config.get('TRELLO_CALLBACK_URL');
    // Note: Utiliser 'token' pour response_type fait que le token est inclus dans le fragment de l'URL de retour.
    const redirectUrl = `https://trello.com/1/authorize?expiration=never&name=DashboardApp&scope=read,write&response_type=token&key=${key}&return_url=${callbackUrl}`;
    return res.redirect(redirectUrl);
  }

  // Endpoint pour frontend : sauvegarde token via POST
  // Le frontend appelle cet endpoint après avoir capturé le token du fragment d'URL.
  @Post('save-token')
  async saveToken(@Body() body: { token: string; userId: string }) {
    const { token, userId } = body;
    // NOTE: Dans une application réelle, le 'userId' devrait être extrait via un Guard/Decorator
    // (e.g., @GetUser('id')) et non passé dans le corps, car c'est un risque de sécurité.
    if (!token || !userId) {
      throw new InternalServerErrorException('Token ou userId manquant');
    }

    await this.trelloService.saveConnection(userId, token);
    return { message: 'Connexion Trello sauvegardée', userId };
  }

  // Affiche les tableaux Trello
  @Get('boards')
  async getBoards(@Query('userId') userId: string) {
    // NOTE: Ce userId devrait être extrait de la session/token de l'utilisateur pour la sécurité.
    return this.trelloService.getBoards(userId);
  }

  // Affiche les cartes d’un tableau
  @Get('cards')
  async getCards(
    @Query('userId') userId: string,
    @Query('boardId') boardId: string,
  ) {
    // NOTE: Ce userId devrait être extrait de la session/token de l'utilisateur pour la sécurité.
    return this.trelloService.getCards(userId, boardId);
  }
}
