import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Review } from 'src/app/core/model/review';
import { environment } from 'src/environments/environment';

@Injectable({ providedIn: 'root' })
export class ReviewApiService {
  constructor(private http: HttpClient) {}

  getDetail(id: string) {
    return this.http.get<Review>(`${environment.baseUrlMovie}review/${id}`);
  }
}
