import { Component, OnDestroy } from '@angular/core';
import { map, tap } from 'rxjs';
import { GlobalFeedbackService } from 'src/app/core/services/feedback.service';
import { MediaService } from 'src/app/core/services/media.service';
import { getFullImageUrl } from 'src/app/core/utils/img.utils';
import { toLoadState } from 'src/app/core/utils/load-state';

const SLIDES = 5;
const INTERVAL = 7000;

@Component({
  selector: 'app-hero',
  templateUrl: './hero.component.html',
  styleUrls: ['./hero.component.scss'],
})
export class HeroComponent implements OnDestroy {
  index = 0;
  trailerKey = '';
  isTrailerModalOpen = false;
  private count = 0;
  private timer?: number;
  private paused = false;
  private readonly reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  readonly vm$ = this.media.getTrending('movie', 'day').pipe(
    map((res) =>
      res.results
        .filter((movie) => movie.backdrop_path)
        .slice(0, SLIDES)
        .map((movie) => ({
          id: movie.id,
          title: movie.title,
          overview: movie.overview,
          year: (movie.release_date ?? '').slice(0, 4),
          score: Math.round(movie.vote_average * 10),
          backdrop: getFullImageUrl(movie.backdrop_path, 'w1280'),
        }))
    ),
    tap((slides) => {
      this.count = slides.length;
      this.start();
    }),
    toLoadState()
  );

  constructor(
    private media: MediaService,
    private feedback: GlobalFeedbackService
  ) {}

  ngOnDestroy(): void {
    this.stop();
  }

  go(index: number): void {
    this.index = index;
    this.start();
  }

  pause(paused: boolean): void {
    this.paused = paused;
  }

  playTrailer(id: number): void {
    this.media.getBestTrailerKey('movie', String(id)).subscribe({
      next: (key) => {
        if (!key) {
          this.feedback.show('No trailer available', 'info');
          return;
        }
        this.trailerKey = key;
        this.isTrailerModalOpen = true;
      },
    });
  }

  private start(): void {
    this.stop();
    if (this.reducedMotion || this.count < 2) return;
    this.timer = window.setInterval(() => {
      // đang xem trailer hoặc đang rê chuột thì đứng yên
      if (this.paused || this.isTrailerModalOpen) return;
      this.index = (this.index + 1) % this.count;
    }, INTERVAL);
  }

  private stop(): void {
    window.clearInterval(this.timer);
  }
}
