import { Controller, Get, Query, Req, Res } from '@nestjs/common';
import { TrelloService } from './trello.service';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
@Controller('trello')
export class TrelloController {
  constructor(
    private trelloService: TrelloService,
    private config: ConfigService,
  ) {}

  // Redirige l'utilisateur vers Trello
  @Get('connect')
  async connect(@Res() res: Response) {
    const key = this.config.get('TRELLO_CLIENT_ID');
    const callbackUrl = this.config.get('TRELLO_CALLBACK_URL');
    const redirectUrl = `https://trello.com/1/authorize?expiration=never&name=DashboardApp&scope=read,write&response_type=token&key=${key}&return_url=${callbackUrl}`;
    return res.redirect(redirectUrl);
  }

  // Callback après autorisation
  @Get('callback')
  async callback(@Req() req: Request, @Res() res: Response) {
    const { token, userId } = req.query; // suppose que tu ajoutes userId depuis ton frontend
    if (!token || !userId) {
      return res.status(400).json({ message: 'Token ou utilisateur manquant' });
    }

    await this.trelloService.saveConnection(userId as string, token as string);
    return res.redirect('/dashboard?connected=trello'); // redirige ton frontend
  }

  //  Endpoint pour afficher les tableaux Trello
  @Get('boards')
  async getBoards(@Query('userId') userId: string) {
    return this.trelloService.getBoards(userId);
  }

  //  Endpoint pour afficher les cartes d’un tableau
  @Get('cards')
  async getCards(
    @Query('userId') userId: string,
    @Query('boardId') boardId: string,
  ) {
    return this.trelloService.getCards(userId, boardId);
  }
}
