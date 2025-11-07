import { Controller, Get, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { SearchQueryDto } from './dto/search-query.dto';
import { GoogleSearchService } from './google-search.service';

@Controller('google-search')
export class GoogleSearchController {
  constructor(private readonly googleSearchService: GoogleSearchService) {}

  /**
   * Endpoint public pour effectuer une recherche web
   * GET /google-search?query=nestjs&num=5&start=1
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  async search(@Query() searchQueryDto: SearchQueryDto) {
    return this.googleSearchService.searchForWidget(searchQueryDto);
  }

  /**
   * Vérifie la configuration de l'API Google Search
   */
  @Get('health')
  @HttpCode(HttpStatus.OK)
  async checkHealth() {
    // On essaie une recherche simple pour vérifier la configuration
    try {
      await this.googleSearchService.searchForWidget({
        query: 'test',
        num: 1,
      });
      return { status: 'ok' };
    } catch (error) {
      return {
        status: 'error',
        message: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}
