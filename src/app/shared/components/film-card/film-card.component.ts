import { Component, Input } from '@angular/core';
import { map, Observable, of, shareReplay, switchMap, tap } from 'rxjs';
import { AccountList, MediaType } from 'src/app/core/model/media';
import { MovieState } from 'src/app/core/model/movieDetail';
import { GlobalFeedbackService } from 'src/app/core/services/feedback.service';
import { MediaService } from 'src/app/core/services/media.service';
import { SessionService } from 'src/app/core/services/session.service';

@Component({
  selector: 'app-film-card',
  templateUrl: './film-card.component.html',
  styleUrls: ['./film-card.component.scss'],
})
export class FilmCardComponent {
  @Input() movie!: any;
  @Input() cardType: 'default' | 'trailer' | 'recommendation' | 'cast' =
    'default';
  @Input() mediaType: MediaType = 'movie';
  trailerKey = '';
  isTrailerModalOpen = false;
  movieState?: MovieState;
  busy = false;
  private state$?: Observable<MovieState>;

  constructor(
    private media: MediaService,
    private session: SessionService,
    private feedBack: GlobalFeedbackService
  ) {}

  get link(): (string | number)[] {
    return this.cardType === 'cast'
      ? ['/person', this.movie.id]
      : ['/', this.mediaType, this.movie.id];
  }

  get imagePath(): string {
    if (this.cardType === 'cast') return this.movie.profile_path;
    if (this.cardType === 'default') return this.movie.poster_path;
    return this.movie.backdrop_path;
  }

  get title(): string {
    return this.movie.title || this.movie.name;
  }

  get subtitle(): string {
    if (this.cardType === 'cast') return this.movie.character;
    return this.movie.release_date || this.movie.first_air_date;
  }

  playTrailer(): void {
    this.media.getBestTrailerKey(this.mediaType, this.movie.id).subscribe({
      next: (key) => {
        if (!key) {
          this.feedBack.show('No trailer available', 'info');
          return;
        }
        this.trailerKey = key;
        this.isTrailerModalOpen = true;
      },
    });
  }

  // chỉ hỏi trạng thái favorite / watchlist khi người dùng chạm vào card
  loadState(): void {
    if (this.cardType === 'cast' || this.session.signedOut) return;
    this.ensureState().subscribe({ error: () => {} });
  }

  toggle(list: AccountList): void {
    if (this.busy) return;
    this.busy = true;
    this.ensureState()
      .pipe(
        switchMap((state) => {
          const value = !state[list];
          return this.media
            .setInList(list, this.mediaType, this.movie.id, value)
            .pipe(map((res) => ({ res, value })));
        })
      )
      .subscribe({
        next: ({ res, value }) => {
          if (this.movieState) this.movieState[list] = value;
          this.feedBack.show(res.status_message);
          this.busy = false;
        },
        error: (err) => {
          this.feedBack.show(err.error?.status_message ?? 'Failed', 'error');
          this.busy = false;
        },
      });
  }

  private ensureState(): Observable<MovieState> {
    if (this.movieState) return of(this.movieState);
    this.state$ ??= this.media
      .getAccountState(this.mediaType, this.movie.id)
      .pipe(
        tap({
          next: (state) => (this.movieState = state),
          error: () => (this.state$ = undefined),
        }),
        shareReplay(1)
      );
    return this.state$;
  }
}
