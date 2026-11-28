import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  BehaviorSubject,
  catchError,
  combineLatest,
  map,
  Observable,
  of,
  startWith,
  switchMap,
} from 'rxjs';
import { MediaService } from 'src/app/core/services/media.service';
import { MEDIA_TYPES } from 'src/app/core/utils/constants/mock-data';
import { capPages, getFullImageUrl } from 'src/app/core/utils/img.utils';

interface SearchResult {
  items: any[];
  total: number;
  totalPages: number;
}

interface SearchView {
  query: string;
  type: string;
  page: number;
  loading: boolean;
  results: Record<string, SearchResult | null>;
}

@Component({
  selector: 'app-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss'],
})
export class SearchComponent {
  readonly types = MEDIA_TYPES;
  private readonly reload$ = new BehaviorSubject<void>(undefined);

  // query, loại và trang đều nằm trên URL để chia sẻ / back lại được
  readonly vm$: Observable<SearchView> = combineLatest([
    this.route.queryParamMap,
    this.reload$,
  ]).pipe(
    switchMap(([params]) => {
      const query = params.get('query') ?? '';
      const type = MEDIA_TYPES.find((t) => t === params.get('type')) ?? 'movie';
      const page = Number(params.get('page')) || 1;
      const base = { query, type, page, results: {} };
      if (!query) return of({ ...base, loading: false });

      const requests = MEDIA_TYPES.map((kind) =>
        this.media.search(kind, query, kind === type ? page : 1).pipe(
          map((res) => ({
            items: res.results.map((item: any) => ({
              ...item,
              poster_path: getFullImageUrl(
                item.poster_path ?? item.profile_path ?? item.logo_path ?? null
              ),
            })),
            total: res.total_results as number,
            totalPages: capPages(res.total_pages),
          })),
          catchError(() => of(null)),
          map((result) => [kind, result] as const)
        )
      );

      return combineLatest(requests).pipe(
        map((entries) => ({
          ...base,
          loading: false,
          results: Object.fromEntries(entries),
        })),
        startWith({ ...base, loading: true })
      );
    })
  );

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private media: MediaService
  ) {}

  select(type: string): void {
    this.navigate({ type, page: 1 });
  }

  paginate(page: number): void {
    this.navigate({ page });
    window.scrollTo({ top: 0 });
  }

  retry(): void {
    this.reload$.next();
  }

  private navigate(queryParams: Record<string, string | number>): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: 'merge',
    });
  }
}
