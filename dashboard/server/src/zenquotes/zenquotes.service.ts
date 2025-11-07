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
  private readonly apiUrl = 'https://zenquotes.io/api/random';
  private cache: QuoteCache | null = null;

  // 2 minutes minimum cache to respect API rate limits
  private readonly MIN_CACHE_DURATION = 2 * 60 * 1000; // 2 minutes

  // Track request times to prevent abuse
  private lastRequestTime = 0;
  private readonly MIN_REQUEST_INTERVAL = 30 * 1000; // 30 seconds between requests

  constructor(private readonly http: HttpService) {}

  async getRandomQuote(): Promise<QuoteCache['quote']> {
    try {
      const now = Date.now();

      // Check if cache is still valid
      if (this.cache && now - this.cache.timestamp < this.MIN_CACHE_DURATION) {
        this.logger.debug(
          `Returning cached quote (age: ${Math.floor((now - this.cache.timestamp) / 1000)}s)`,
        );
        return this.cache.quote;
      }

      // Rate limiting: prevent requests too close together
      const timeSinceLastRequest = now - this.lastRequestTime;
      if (timeSinceLastRequest < this.MIN_REQUEST_INTERVAL) {
        this.logger.warn(
          `Request too soon (${timeSinceLastRequest}ms ago), using stale cache`,
        );
        if (this.cache) {
          return this.cache.quote;
        }
        throw new Error(
          'Veuillez patienter avant de faire une nouvelle requête',
        );
      }

      // Fetch new quote from API
      this.logger.log('Fetching new quote from ZenQuotes API');
      this.lastRequestTime = now;

      const { data } = await this.http.axiosRef.get(this.apiUrl, {
        timeout: 5000, // 5 second timeout
        headers: {
          'User-Agent': 'Dashboard-Widget/1.0',
        },
      });

      const rawQuote = Array.isArray(data) ? data[0] : data;

      const formattedQuote = {
        quote: rawQuote.q,
        author: rawQuote.a,
        html: rawQuote.h,
        source: 'ZenQuotes.io',
      };

      // Update cache
      this.cache = {
        quote: formattedQuote,
        timestamp: now,
      };

      this.logger.log(
        `Quote cached successfully: "${formattedQuote.quote.substring(0, 50)}..."`,
      );
      return formattedQuote;
    } catch (error) {
      this.logger.error(`Error fetching quote: ${error.message}`, error.stack);

      // Handle rate limiting (429)
      if (error.response?.status === 429) {
        this.logger.warn('Rate limited by ZenQuotes API');

        // Return stale cache if available
        if (this.cache) {
          this.logger.debug('Returning stale cache due to rate limit');
          return this.cache.quote;
        }

        throw new Error(
          'Limite de requêtes atteinte. Veuillez réessayer dans quelques minutes.',
        );
      }

      // Handle timeout
      if (error.code === 'ECONNABORTED') {
        this.logger.error('Request timeout');

        if (this.cache) {
          return this.cache.quote;
        }

        throw new Error("Délai d'attente dépassé. Veuillez réessayer.");
      }

      // Return stale cache for any other error
      if (this.cache) {
        this.logger.debug('Returning stale cache due to error');
        return this.cache.quote;
      }

      throw new Error('Impossible de charger une citation pour le moment');
    }
  }

  /**
   * Get cache status for debugging/monitoring
   */
  getCacheStatus(): {
    hasCache: boolean;
    cacheAge?: number;
    isValid?: boolean;
  } {
    if (!this.cache) {
      return { hasCache: false };
    }

    const now = Date.now();
    const age = now - this.cache.timestamp;
    const isValid = age < this.MIN_CACHE_DURATION;

    return {
      hasCache: true,
      cacheAge: Math.floor(age / 1000), // in seconds
      isValid,
    };
  }

  /**
   * Clear cache (useful for testing or admin operations)
   */
  clearCache(): void {
    this.logger.log('Cache cleared manually');
    this.cache = null;
    this.lastRequestTime = 0;
  }
}
