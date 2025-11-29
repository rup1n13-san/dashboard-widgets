// /* eslint-disable @typescript-eslint/no-unsafe-return */
// /* eslint-disable @typescript-eslint/no-unsafe-member-access */
// /* eslint-disable @typescript-eslint/no-unsafe-assignment */
// import { HttpService } from '@nestjs/axios';
// import { Injectable } from '@nestjs/common';
// @Injectable()
// export class ZenquotesService {
//   private readonly apiUrl = 'https://zenquotes.io/api/random';

//   private cache: {
//     quote: any;
//     timestamp: number;
//   } | null = null;

//   private readonly MIN_DURATION = 3 * 60 * 1000;

//   constructor(private readonly http: HttpService) {}

//   async getRandomQuote() {
//     try {
//       const now = Date.now();
//       if (this.cache && now - this.cache.timestamp < this.MIN_DURATION) {
//         return this.cache.quote;
//       }
//       const { data } = await this.http.axiosRef.get(this.apiUrl);
//       const quote = Array.isArray(data) ? data[0] : data;

//       const quoteResult = {
//         quote: quote.q,
//         author: quote.a,
//         html: quote.h,
//         source: 'ZenQuotes.io',
//       };
//       this.cache = { quote: quoteResult, timestamp: now };
//       return quoteResult;
//     } catch (error) {
//       console.error('Erreur ZenQuotes:', error.message);
//       throw new Error('Impossible de charger une citation pour le moment');
//     }
//   }
// }
import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';

interface QuoteCache {
  quote: {
    quote: string;
    author: string;
    html?: string;
    source: string;
  };
  timestamp: number;
}

@Injectable()
export class ZenquotesService {
  private readonly logger = new Logger(ZenquotesService.name);
  private readonly apiUrl = 'https://zenquotes.io/api/quotes';
  private quotesPool: QuoteCache['quote'][] = [];
  private lastPoolFetch = 0;
  private readonly POOL_REFRESH_INTERVAL = 5 * 60 * 1000; // 5 minutes
  private readonly MIN_REQUEST_INTERVAL = 30 * 1000; // 30 seconds between API requests

  constructor(private readonly http: HttpService) {}

  async getRandomQuote(): Promise<QuoteCache['quote']> {
    try {
      const now = Date.now();

      // Refresh pool if empty or too old
      if (
        this.quotesPool.length === 0 ||
        now - this.lastPoolFetch > this.POOL_REFRESH_INTERVAL
      ) {
        await this.refreshQuotesPool();
      }

      // Return a random quote from the pool
      if (this.quotesPool.length > 0) {
        const randomIndex = Math.floor(Math.random() * this.quotesPool.length);
        const quote = this.quotesPool[randomIndex];
        this.logger.debug(
          `Returning quote ${randomIndex + 1}/${this.quotesPool.length} from pool`,
        );
        return quote;
      }

      throw new Error('No quotes available in pool');
    } catch (error) {
      this.logger.error(`Error getting quote: ${error.message}`, error.stack);
      throw new Error('Impossible de charger une citation pour le moment');
    }
  }

  private async refreshQuotesPool(): Promise<void> {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastPoolFetch;

    if (timeSinceLastRequest < this.MIN_REQUEST_INTERVAL) {
      this.logger.warn(
        `Pool refresh too soon (${timeSinceLastRequest}ms ago), skipping`,
      );
      return;
    }

    try {
      this.logger.log('Refreshing quotes pool from ZenQuotes API');
      this.lastPoolFetch = now;

      const { data } = await this.http.axiosRef.get(this.apiUrl, {
        timeout: 5000,
        headers: {
          'User-Agent': 'Dashboard-Widget/1.0',
        },
      });

      if (!Array.isArray(data) || data.length === 0) {
        throw new Error('Invalid response from API');
      }

      this.quotesPool = data.map((rawQuote: any) => ({
        quote: rawQuote.q,
        author: rawQuote.a,
        html: rawQuote.h,
        source: 'ZenQuotes.io',
      }));

      this.logger.log(`Pool refreshed with ${this.quotesPool.length} quotes`);
    } catch (error) {
      this.logger.error(
        `Error refreshing quotes pool: ${error.message}`,
        error.stack,
      );

      if (error.response?.status === 429) {
        this.logger.warn('Rate limited by ZenQuotes API');
        throw new Error(
          'Limite de requêtes atteinte. Veuillez réessayer dans quelques minutes.',
        );
      }

      if (error.code === 'ECONNABORTED') {
        this.logger.error('Request timeout');
        throw new Error("Délai d'attente dépassé. Veuillez réessayer.");
      }

      throw error;
    }
  }

  /**
   * Get pool status for debugging/monitoring
   */
  getPoolStatus(): {
    poolSize: number;
    lastRefresh?: number;
    ageInSeconds?: number;
  } {
    if (!this.quotesPool.length) {
      return { poolSize: 0 };
    }

    const now = Date.now();
    const age = now - this.lastPoolFetch;

    return {
      poolSize: this.quotesPool.length,
      lastRefresh: this.lastPoolFetch,
      ageInSeconds: Math.floor(age / 1000),
    };
  }

  /**
   * Clear pool (useful for testing or admin operations)
   */
  clearPool(): void {
    this.logger.log('Pool cleared manually');
    this.quotesPool = [];
    this.lastPoolFetch = 0;
  }
}
