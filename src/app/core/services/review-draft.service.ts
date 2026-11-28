import { Injectable } from '@angular/core';
import { MediaType } from '../model/media';

export interface ReviewDraft {
  content: string;
  rating: number | null;
  updatedAt: string;
}

const KEY = 'localReviews';

/** TMDB API không cho đăng review, nên bài viết chỉ lưu trên trình duyệt. */
@Injectable({ providedIn: 'root' })
export class ReviewDraftService {
  get(type: MediaType, id: string): ReviewDraft | null {
    return this.readAll()[`${type}-${id}`] ?? null;
  }

  save(type: MediaType, id: string, content: string, rating: number | null) {
    const all = this.readAll();
    all[`${type}-${id}`] = {
      content,
      rating,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(KEY, JSON.stringify(all));
  }

  remove(type: MediaType, id: string): void {
    const all = this.readAll();
    delete all[`${type}-${id}`];
    localStorage.setItem(KEY, JSON.stringify(all));
  }

  private readAll(): Record<string, ReviewDraft> {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? '{}');
    } catch {
      return {};
    }
  }
}
