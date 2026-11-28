import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable, of, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';
import { CastResponse } from '../model/credit';
import { AccountList, Episode, MediaType, Trailer } from '../model/media';
import { MovieDetail, MovieState } from '../model/movieDetail';
import { ReviewResponse } from '../model/review';
import { TrendingFilmResponse } from '../model/trendingMovie';
import { SessionService } from './session.service';

type Query = Record<string, string | number>;

/** Dùng chung cho movie và tv: loại media luôn là tham số đầu tiên. */
@Injectable({ providedIn: 'root' })
export class MediaService {
  private readonly account = `account/${environment.accountId}`;

  constructor(private http: HttpClient, private session: SessionService) {}

  getTrending(type: MediaType, window: string) {
    return this.get<TrendingFilmResponse>(`trending/${type}/${window}`);
  }

  getList(type: MediaType, list: string, page: number) {
    return this.get<TrendingFilmResponse>(`${type}/${list}`, { page });
  }

  discover(type: MediaType, filters: Query) {
    let params = new HttpParams();
    Object.keys(filters).forEach((key) => {
      if (filters[key]) params = params.set(key, filters[key]);
    });
    return this.http.get<TrendingFilmResponse>(
      `${environment.baseUrlMovie}discover/${type}`,
      { params }
    );
  }

  getDetail(type: MediaType, id: string) {
    return this.get<MovieDetail>(`${type}/${id}`);
  }

  getCredits(type: MediaType, id: string) {
    return this.get<CastResponse>(`${type}/${id}/credits`);
  }

  getRecommendations(type: MediaType, id: string) {
    return this.get<TrendingFilmResponse>(`${type}/${id}/recommendations`);
  }

  getReviews(type: MediaType, id: string, page: number) {
    return this.get<ReviewResponse>(`${type}/${id}/reviews`, { page });
  }

  getImages(type: MediaType, id: string) {
    // không gửi language để TMDB trả về đủ ảnh
    return this.http.get<{ backdrops: any[]; posters: any[] }>(
      `${environment.baseUrlMovie}${type}/${id}/images`
    );
  }

  getVideos(type: MediaType, id: string): Observable<Trailer[]> {
    return this.get<{ results: Trailer[] }>(`${type}/${id}/videos`).pipe(
      map((res) => res.results)
    );
  }

  getBestTrailerKey(type: MediaType, id: string): Observable<string | null> {
    return this.getVideos(type, id).pipe(
      map((videos) => {
        const youtube = videos.filter((video) => video.site === 'YouTube');
        const best =
          youtube.find((video) => video.name === 'Official Trailer') ??
          youtube.find((video) => video.type === 'Trailer');
        return best?.key ?? null;
      })
    );
  }

  getExternalIds(type: MediaType, id: string) {
    return this.get<Record<string, string | null>>(`${type}/${id}/external_ids`);
  }

  // movie trả về `keywords`, tv trả về `results`
  getKeywords(type: MediaType, id: string): Observable<string[]> {
    return this.get<{
      keywords?: { name: string }[];
      results?: { name: string }[];
    }>(`${type}/${id}/keywords`).pipe(
      map((res) => (res.keywords ?? res.results ?? []).map((k) => k.name))
    );
  }

  getSeasonEpisodes(id: string, season: number): Observable<Episode[]> {
    return this.get<{ episodes: Episode[] }>(`tv/${id}/season/${season}`).pipe(
      map((res) => res.episodes)
    );
  }

  getGenres(type: MediaType) {
    return this.get<{ genres: { id: number; name: string }[] }>(
      `genre/${type}/list`
    );
  }

  getLanguages() {
    return this.get<{ english_name: string; iso_639_1: string }[]>(
      'configuration/languages'
    );
  }

  search(kind: string, query: string, page: number) {
    return this.get<any>(`search/${kind}`, { query, page });
  }

  getAccountList(list: AccountList, type: MediaType, page: number) {
    const segment = type === 'movie' ? 'movies' : 'tv';
    return this.get<TrendingFilmResponse>(
      `${this.account}/${list}/${segment}`,
      { page }
    );
  }

  getAccountState(type: MediaType, id: string): Observable<MovieState> {
    if (this.session.signedOut) {
      return of({ id, favorite: false, watchlist: false, rated: false });
    }
    return this.http.get<MovieState>(
      `${environment.baseUrlMovie}${type}/${id}/account_states`
    );
  }

  setInList(
    list: AccountList,
    type: MediaType,
    id: string | number,
    value: boolean
  ): Observable<{ success: boolean; status_message: string }> {
    if (this.session.signedOut) {
      return throwError(() => ({
        error: { status_message: 'Please sign in again to use this action.' },
      }));
    }
    return this.http.post<{ success: boolean; status_message: string }>(
      `${environment.baseUrlMovie}${this.account}/${list}`,
      { media_type: type, media_id: id, [list]: value }
    );
  }

  private get<T>(path: string, query: Query = {}): Observable<T> {
    return this.http.get<T>(`${environment.baseUrlMovie}${path}`, {
      params: new HttpParams({
        fromObject: { language: 'en-US', ...query },
      }),
    });
  }
}
