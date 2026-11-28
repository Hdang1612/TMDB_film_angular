import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  BehaviorSubject,
  combineLatest,
  map,
  Observable,
  switchMap,
} from 'rxjs';
import { MediaType } from 'src/app/core/model/media';
import { TrendingFilm } from 'src/app/core/model/trendingMovie';
import { MediaService } from 'src/app/core/services/media.service';
import {
  MOVIE_TYPE_MAP,
  TV_SHOW_TYPE_MAP,
} from 'src/app/core/utils/constants/mock-data';
import { capPages, withImages } from 'src/app/core/utils/img.utils';
import { LoadState, toLoadState } from 'src/app/core/utils/load-state';

type Filters = Record<string, string> | null;

type ListView = LoadState<{ items: TrendingFilm[]; totalPages: number }> & {
  title: string;
  page: number;
};

@Component({
  selector: 'app-media-list',
  templateUrl: './media-list.component.html',
  styleUrls: ['./media-list.component.scss'],
})
export class MediaListComponent {
  readonly mediaType: MediaType = this.route.snapshot.data['mediaType'];

  private query$ = new BehaviorSubject<{ page: number; filters: Filters }>({
    page: 1,
    filters: null,
  });
  private readonly reload$ = new BehaviorSubject<void>(undefined);

  readonly vm$: Observable<ListView> = this.route.paramMap.pipe(
    switchMap((params) => {
      const typeMap =
        this.mediaType === 'tv' ? TV_SHOW_TYPE_MAP : MOVIE_TYPE_MAP;
      const list = typeMap[params.get('type') ?? ''] ?? typeMap[''];
      // đổi danh sách thì quay về trang 1 và bỏ bộ lọc
      this.query$ = new BehaviorSubject<{ page: number; filters: Filters }>({
        page: 1,
        filters: null,
      });

      return combineLatest([this.query$, this.reload$]).pipe(
        switchMap(([{ page, filters }]) => {
          const request$ = filters
            ? this.media.discover(this.mediaType, { ...filters, page })
            : this.media.getList(this.mediaType, list.type, page);

          return request$.pipe(
            map((res) => ({
              items: res.results.map((item) => withImages(item)),
              totalPages: capPages(res.total_pages),
            })),
            toLoadState(),
            map((state) => ({ ...state, title: list.title, page }))
          );
        })
      );
    })
  );

  constructor(private route: ActivatedRoute, private media: MediaService) {}

  paginate(page: number): void {
    this.query$.next({ ...this.query$.value, page });
    window.scrollTo({ top: 0 });
  }

  applyFilters(filters: Filters): void {
    this.query$.next({ page: 1, filters });
  }

  retry(): void {
    this.reload$.next();
  }
}
