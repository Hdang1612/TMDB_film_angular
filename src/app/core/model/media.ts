export type MediaType = 'movie' | 'tv';
export type AccountList = 'favorite' | 'watchlist';

export interface Trailer {
  key: string;
  name: string;
  site: string;
  type: string;
}

export interface Season {
  id: number;
  season_number: number;
  name: string;
  overview: string;
  air_date: string | null;
  episode_count: number;
  poster_path: string | null;
}

export interface Episode {
  id: number;
  episode_number: number;
  name: string;
  overview: string;
  air_date: string | null;
  runtime: number | null;
}

export interface UserProfile {
  id: number;
  username: string;
}
