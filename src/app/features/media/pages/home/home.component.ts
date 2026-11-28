import { Component, OnDestroy, OnInit } from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import {
  TrendingFilm,
  TrendingFilmResponse,
} from 'src/app/core/model/trendingMovie';
import { MediaService } from 'src/app/core/services/media.service';
import { HOME_SECTIONS } from 'src/app/core/utils/constants/mock-data';
import { withImages } from 'src/app/core/utils/img.utils';
import { cloneSections } from 'src/app/core/utils/section.utils';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnInit, OnDestroy {
  homeSection = cloneSections(HOME_SECTIONS);
  private requests = new Map<string, Subscription>();

  constructor(private media: MediaService) {}

  ngOnInit(): void {
    this.homeSection.forEach((section) =>
      this.loadList(section.key, section.btnGroup[0].value)
    );
  }

  ngOnDestroy(): void {
    this.requests.forEach((request) => request.unsubscribe());
  }

  loadList(sectionKey: string, value: string): void {
    const section = this.homeSection.find((s) => s.key === sectionKey);
    if (!section) return;

    // huỷ request cũ để kết quả không về sai thứ tự khi bấm liên tục
    this.requests.get(sectionKey)?.unsubscribe();
    section.loading = true;
    const request = this.fetch(sectionKey, value).subscribe({
      next: (res) => {
        section.data = res.results.map((movie: TrendingFilm) =>
          withImages(movie)
        );
        section.loading = false;
      },
      error: () => {
        section.data = [];
        section.loading = false;
      },
    });
    this.requests.set(sectionKey, request);
  }

  private fetch(
    sectionKey: string,
    value: string
  ): Observable<TrendingFilmResponse> {
    switch (sectionKey) {
      case 'trailer':
        return this.media.getList(
          'movie',
          value === 'intheater' ? 'now_playing' : 'popular',
          1
        );
      case 'popular':
        // endpoint popular không có mốc thời gian, "This Week" dùng trending/week
        return value === 'week'
          ? this.media.getTrending('movie', 'week')
          : this.media.getList('movie', 'popular', 1);
      default:
        return this.media.getTrending('movie', value);
    }
  }
}
