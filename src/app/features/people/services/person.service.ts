import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PeopleResponse, PersonDetail } from 'src/app/core/model/credit';
import { TrendingFilm } from 'src/app/core/model/trendingMovie';
import { environment } from 'src/environments/environment';

@Injectable({ providedIn: 'root' })
export class PersonService {
  constructor(private http: HttpClient) {}

  getPopularPeople(page: number) {
    return this.get<PeopleResponse>('person/popular', page);
  }

  getPeopleDetail(id: string) {
    return this.get<PersonDetail>(`person/${id}`);
  }

  getPeopleSocial(id: string) {
    return this.get<Record<string, string | null>>(`person/${id}/external_ids`);
  }

  getPeopleMovie(id: string) {
    return this.get<{ cast: TrendingFilm[] }>(`person/${id}/movie_credits`);
  }

  private get<T>(path: string, page = 1): Observable<T> {
    return this.http.get<T>(`${environment.baseUrlMovie}${path}`, {
      params: new HttpParams({ fromObject: { language: 'en-US', page } }),
    });
  }
}
