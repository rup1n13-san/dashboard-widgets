/**
 * Un résultat individuel de recherche Google
 */
export interface SearchResult {
  title: string;
  link: string;
  snippet: string;
  displayLink: string;
  pagemap?: {
    cse_thumbnail?: Array<{ src: string }>;
  };
}

/**
 * La réponse complète de l'API Google
 */
export interface GoogleApiResponse {
  searchInformation: {
    totalResults: string;
    searchTime: number;
  };
  items?: SearchResult[];
  queries?: {
    nextPage?: Array<{ startIndex: number }>;
  };
}

/**
 * Format de réponse pour le front
 */
export interface FormattedSearchResponse {
  query: string;
  totalResults: string;
  searchTime: number;
  items: Array<{
    title: string;
    link: string;
    snippet: string;
    displayLink: string;
    thumbnail: string | null;
  }>;
  hasNextPage: boolean;
  nextPageStart: number | null;
}
