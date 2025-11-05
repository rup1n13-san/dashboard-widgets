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
  @Get('connect')
  async connect(@Res() res: Response) {
    const key = this.config.get('TRELLO_CLIENT_ID');
    const callbackUrl = this.config.get('TRELLO_CALLBACK_URL');
    const redirectUrl = `https://trello.com/1/authorize?expiration=never&name=DashboardApp&scope=read,write&response_type=token&key=${key}&return_url=${callbackUrl}`;
    return res.redirect(redirectUrl);
  }

  // 🔹 Callback pour test direct via query string (token et userId)
  @Get('callback')
  async callback(
    @Query('token') token?: string,
    @Query('userId') userId?: string,
    @Res() res?: Response,
  ) {
    if (!token || !userId) {
      throw new InternalServerErrorException(
        'Token ou userId manquant. Utilise ?token=...&userId=... pour tester.',
      );
    }

    await this.trelloService.saveConnection(userId, token);

    if (res) {
      return res.json({ message: 'Trello connecté !', userId, token });
    }
  }

  // 🔹 Endpoint pour frontend : sauvegarde token via POST
  @Post('save-token')
  async saveToken(@Body() body: { token: string; userId: string }) {
    const { token, userId } = body;
    if (!token || !userId) {
      throw new InternalServerErrorException('Token ou userId manquant');
    }

    await this.trelloService.saveConnection(userId, token);
    return { message: 'Connexion Trello sauvegardée', userId };
  }

  // 🔹 Affiche les tableaux Trello
  @Get('boards')
  async getBoards(@Query('userId') userId: string) {
    return this.trelloService.getBoards(userId);
  }

  // 🔹 Affiche les cartes d’un tableau
  @Get('cards')
  async getCards(
    @Query('userId') userId: string,
    @Query('boardId') boardId: string,
  ) {
    return this.trelloService.getCards(userId, boardId);
  }
}
