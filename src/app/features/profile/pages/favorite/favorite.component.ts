import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject, map, Observable, switchMap, tap } from 'rxjs';
import { AccountList, MediaType } from 'src/app/core/model/media';
import { TrendingFilm } from 'src/app/core/model/trendingMovie';
import { MediaService } from 'src/app/core/services/media.service';
import { capPages, getFullImageUrl } from 'src/app/core/utils/img.utils';
import { LoadState, toLoadState } from 'src/app/core/utils/load-state';

type FavoriteView = LoadState<{
  results: TrendingFilm[];
  totalPages: number;
  totalItems: number;
}> & { type: MediaType; page: number };

@Component({
  selector: 'app-favorite',
  templateUrl: './favorite.component.html',
  styleUrls: ['./favorite.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FavoriteComponent {
  readonly listType: AccountList = this.route.snapshot.data['listType'];
  private page$ = new BehaviorSubject<number>(1);

  readonly vm$: Observable<FavoriteView> = this.route.paramMap.pipe(
    switchMap((params) => {
      const type: MediaType = params.get('type') === 'tv' ? 'tv' : 'movie';
      this.page$ = new BehaviorSubject<number>(1);
      return this.page$.pipe(
        switchMap((page) =>
          this.media.getAccountList(this.listType, type, page).pipe(
            // xoá mục cuối của trang thì lùi về trang trước
            tap((res) => {
              if (!res.results.length && page > 1) this.paginate(page - 1);
            }),
            map((res) => ({
              results: res.results.map((m) => ({
                ...m,
                poster_path: getFullImageUrl(m.poster_path),
              })),
              totalPages: capPages(res.total_pages),
              totalItems: res.total_results,
            })),
            toLoadState(),
            map((state) => ({ ...state, type, page }))
          )
        )
      );
    })
  );

  constructor(private media: MediaService, private route: ActivatedRoute) {}

  paginate(page: number): void {
    this.page$.next(page);
  }

  reload(): void {
    this.page$.next(this.page$.value);
  }
}
