// src/youtube/youtube-auth.controller.ts
import {
  Controller,
  Get,
  Query,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Response, Request } from 'express'; // ✅ import type pour éviter TS1272
import axios from 'axios';
import { PrismaService } from '../prisma/prisma.service';

/**
 * Interface pour typer la requête contenant un utilisateur authentifié.
 */
interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email?: string;
    username?: string;
  };
}

@Controller('youtube')
export class YoutubeAuthController {
  private readonly clientId: string;
  private readonly clientSecret: string;
  private readonly redirectUri: string;

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    // ✅ Correction TS2322 : valeurs forcées en string
    this.clientId = this.config.get<string>('YOUTUBE_CLIENT_ID') ?? '';
    this.clientSecret = this.config.get<string>('YOUTUBE_CLIENT_SECRET') ?? '';
    this.redirectUri = this.config.get<string>('YOUTUBE_REDIRECT_URI') ?? '';
  }

  /**
   * Génère l'URL d'authentification OAuth2 de YouTube.
   */
  @Get('auth/url')
  getAuthUrl() {
    const scope = [
      'https://www.googleapis.com/auth/youtube.readonly',
      'https://www.googleapis.com/auth/userinfo.profile',
    ].join(' ');

    const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${this.clientId}&redirect_uri=${this.redirectUri}&response_type=code&scope=${encodeURIComponent(scope)}&access_type=offline&prompt=consent`;

    return { url };
  }

  /**
   * Callback après l'authentification OAuth2 de YouTube.
   * Échange le code contre un token, récupère les infos et enregistre la connexion.
   */
  @Get('auth/callback')
  async handleCallback(
    @Query('code') code: string,
    @Req() req: AuthenticatedRequest,
    @Res() res: Response,
  ) {
    if (!code) throw new UnauthorizedException('Missing code');

    // ✅ Sécurité : vérifier que l'utilisateur est bien authentifié
    if (!req.user || !req.user.id) {
      throw new UnauthorizedException('Utilisateur non authentifié.');
    }

    // 🎟️ Échange du code contre un access_token
    const tokenRes = await axios.post('https://oauth2.googleapis.com/token', {
      code,
      client_id: this.clientId,
      client_secret: this.clientSecret,
      redirect_uri: this.redirectUri,
      grant_type: 'authorization_code',
    });

    const { access_token, refresh_token, expires_in } = tokenRes.data;

    // 👤 Récupère les infos du profil Google
    const userInfo = await axios.get(
      'https://www.googleapis.com/oauth2/v2/userinfo',
      {
        headers: { Authorization: `Bearer ${access_token}` },
      },
    );

    // 🔗 Récupère le service YouTube dans la DB
    const youtubeService = await this.prisma.service.findUnique({
      where: { name: 'youtube' },
    });

    if (!youtubeService) {
      throw new UnauthorizedException('Service YouTube introuvable.');
    }

    // 💾 Enregistre ou met à jour la connexion de service (dans ServiceConnection)
    await this.prisma.serviceConnection.upsert({
      where: {
        userId_serviceId: {
          userId: req.user.id,
          serviceId: youtubeService.id,
        },
      },
      update: {
        accessToken: access_token,
        refreshToken: refresh_token,
        scopes: 'youtube.readonly userinfo.profile',
        expiresAt: new Date(Date.now() + expires_in * 1000),
      },
      create: {
        userId: req.user.id,
        serviceId: youtubeService.id,
        accessToken: access_token,
        refreshToken: refresh_token,
        scopes: 'youtube.readonly userinfo.profile',
        expiresAt: new Date(Date.now() + expires_in * 1000),
      },
    });

    // 🔁 Redirige vers le dashboard frontend
    const frontUrl =
      this.config.get<string>('FRONT_URL') ?? 'http://localhost:5173';
    return res.redirect(`${frontUrl}/dashboard`);
  }
}
