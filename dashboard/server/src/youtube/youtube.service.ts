import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class YoutubeService {
  private readonly YOUTUBE_API_URL = 'https://www.googleapis.com/youtube/v3';

  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService,
  ) {}

  /**
   * Effectue un appel à l'API YouTube Data v3.
   * La clé API est récupérée via le ConfigService.
   */
  private async fetchYoutubeApi(endpoint: string, params: URLSearchParams) {
    const apiKey = this.config.get<string>('YOUTUBE_API_KEY');

    // FIX TS2345: Vérification obligatoire de la clé API
    if (!apiKey) {
      throw new InternalServerErrorException(
        'YOUTUBE_API_KEY est manquant dans la configuration. Veuillez la définir dans vos variables d environnement (e.g., .env).',
      );
    }

    // Ajout de la clé API aux paramètres (maintenant assuré d'être une string)
    params.set('key', apiKey);

    const url = `${this.YOUTUBE_API_URL}${endpoint}?${params.toString()}`;

    try {
      const response = await firstValueFrom(this.http.get(url));
      return response.data;
    } catch (error) {
      // Gestion des erreurs de l'API externe
      console.error(
        'YouTube API Error:',
        error.response?.data || error.message,
      );
      throw new InternalServerErrorException(
        'Erreur lors de la communication avec l API YouTube.',
      );
    }
  }

  /**
   * Récupère les statistiques de base pour une chaîne donnée (Nom, Vues, Abonnés, Vidéos).
   */
  async getChannelStats(channelId: string) {
    const params = new URLSearchParams({
      part: 'statistics,snippet',
      id: channelId,
    });
    // Endpoint: /channels
    return this.fetchYoutubeApi('/channels', params);
  }

  /**
   * Récupère les dernières vidéos mises en ligne pour une chaîne donnée (max 5 résultats).
   */
  async getLatestVideos(channelId: string) {
    const params = new URLSearchParams({
      part: 'snippet',
      channelId: channelId,
      maxResults: '5',
      order: 'date',
      type: 'video',
    });
    // Endpoint: /search
    return this.fetchYoutubeApi('/search', params);
  }
}
