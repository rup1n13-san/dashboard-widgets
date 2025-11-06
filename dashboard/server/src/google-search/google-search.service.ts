import { HttpService } from '@nestjs/axios';
import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { SearchQueryDto } from './dto/search-query.dto';
import {
  FormattedSearchResponse,
  GoogleApiResponse,
} from './interfaces/google-search.interface';

@Injectable()
export class GoogleSearchService {
  private readonly logger = new Logger(GoogleSearchService.name);
  private readonly apiKey: string;
  private readonly searchEngineId: string;
  private readonly apiBaseUrl = 'https://www.googleapis.com/customsearch/v1';

  // Configuration constante
  private static readonly CONFIG = {
    MAX_RESULTS: 10,
    SAFE_SEARCH: 'active',
    LANGUAGE: 'fr',
    TIMEOUT: 5000,
  } as const;

  // Messages d'erreur
  private static readonly ERRORS = {
    CONFIG_MISSING: "Configuration de l'API Google Search manquante",
    INVALID_RESPONSE: 'Réponse API invalide',
    BAD_REQUEST: 'Requête invalide',
    UNAUTHORIZED: 'Clé API invalide',
    QUOTA_EXCEEDED: 'Quota API dépassé',
    TOO_MANY_REQUESTS: 'Trop de requêtes',
    INTERNAL_ERROR: 'Erreur serveur',
  } as const;

  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService,
  ) {
    const apiKey = this.config.get<string>('GOOGLE_SEARCH_API_KEY');
    const searchEngineId = this.config.get<string>('GOOGLE_SEARCH_ENGINE_ID');

    if (!apiKey || !searchEngineId) {
      this.logger.error('API Google Search non configurée');
      throw new Error("Configuration de l'API Google Search manquante");
    }

    this.apiKey = apiKey;
    this.searchEngineId = searchEngineId;
    this.logger.log('API Google Search configurée');
  }

  /**
   * Effectue une recherche via l'API Google Custom Search
   */
  private async search(
    searchQueryDto: SearchQueryDto,
  ): Promise<GoogleApiResponse> {
    const { query, num = 20, start = 1 } = searchQueryDto;

    try {
      this.logger.log(`Recherche: "${query}"`);

      const params = {
        key: this.apiKey,
        cx: this.searchEngineId,
        q: query,
        num: Math.min(Number(num), 10).toString(),
        start: Math.max(Number(start), 1).toString(),
        safe: 'active',
        hl: 'en',
      };

      const response = await firstValueFrom<{ data: GoogleApiResponse }>(
        this.http.get<GoogleApiResponse>(this.apiBaseUrl, {
          params,
          timeout: 5000,
        }),
      );

      if (!response.data) {
        throw new Error(GoogleSearchService.ERRORS.INVALID_RESPONSE);
      }

      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * Formate les résultats
   */
  async searchForWidget(
    searchQueryDto: SearchQueryDto,
  ): Promise<FormattedSearchResponse> {
    const results = await this.search(searchQueryDto);

    return {
      query: searchQueryDto.query,
      totalResults: results.searchInformation?.totalResults || '0',
      searchTime: results.searchInformation?.searchTime || 0,
      items:
        results.items?.map((item) => ({
          title: item.title,
          link: item.link,
          snippet: item.snippet,
          displayLink: item.displayLink,
          thumbnail: item.pagemap?.cse_thumbnail?.[0]?.src || null,
        })) || [],
      hasNextPage: !!results.queries?.nextPage,
      nextPageStart: results.queries?.nextPage?.[0]?.startIndex || null,
    };
  }

  /**
   * Gère les erreurs de l'API de manière standardisée
   */
  private handleError(error: unknown): never {
    const message = error instanceof Error ? error.message : 'Erreur inconnue';
    this.logger.error(`${message}`);

    if (this.isHttpError(error)) {
      const status = error.response?.status;
      switch (status) {
        case 400:
          throw new HttpException('Requête invalide', HttpStatus.BAD_REQUEST);
        case 401:
          throw new HttpException('Clé API invalide', HttpStatus.UNAUTHORIZED);
        case 403:
          throw new HttpException('Quota API dépassé', HttpStatus.FORBIDDEN);
        case 429:
          throw new HttpException(
            'Trop de requêtes',
            HttpStatus.TOO_MANY_REQUESTS,
          );
      }
    }

    throw new HttpException('Erreur serveur', HttpStatus.INTERNAL_SERVER_ERROR);
  }

  /**
   * Type guard pour les erreurs HTTP
   */
  private isHttpError(
    error: unknown,
  ): error is { response?: { status: number } } {
    return (
      error !== null &&
      typeof error === 'object' &&
      'response' in error &&
      typeof (error as any).response?.status === 'number'
    );
  }
}
