import { Component, ElementRef, HostListener, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  map,
  of,
  Subject,
  switchMap,
} from 'rxjs';
import { MediaService } from 'src/app/core/services/media.service';
import { getFullImageUrl } from 'src/app/core/utils/img.utils';

interface Suggestion {
  link: (string | number)[];
  title: string;
  kind: string;
  year: string;
  image: string;
}

const KINDS: Record<string, string> = {
  movie: 'Movie',
  tv: 'TV',
  person: 'Person',
};

@Component({
  selector: 'app-header-search',
  templateUrl: './header-search.component.html',
  styleUrls: ['./header-search.component.scss'],
})
export class HeaderSearchComponent {
  isOpen = false;
  query = '';
  private readonly query$ = new Subject<string>();

  @ViewChild('input') set input(ref: ElementRef<HTMLInputElement> | undefined) {
    ref?.nativeElement.focus();
  }

  readonly suggestions$ = this.query$.pipe(
    map((query) => query.trim()),
    debounceTime(300),
    distinctUntilChanged(),
    switchMap((query) => {
      if (query.length < 2) return of([] as Suggestion[]);
      return this.media.search('multi', query, 1).pipe(
        map((res) => this.toSuggestions(res.results)),
        catchError(() => of([] as Suggestion[]))
      );
    })
  );

  constructor(
    private media: MediaService,
    private router: Router,
    private host: ElementRef<HTMLElement>
  ) {}

  toggle(): void {
    if (this.isOpen) this.close();
    else this.isOpen = true;
  }

  close(): void {
    this.isOpen = false;
    this.query = '';
    // suggestions$ bị huỷ khi đóng, mở lại thì bắt đầu từ ô trống
  }

  onType(query: string): void {
    this.query = query;
    this.query$.next(query);
  }

  submit(): void {
    const query = this.query.trim();
    if (!query) return;
    this.close();
    this.router.navigate(['/search'], { queryParams: { query } });
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.isOpen) this.close();
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent): void {
    if (this.isOpen && !this.host.nativeElement.contains(event.target as Node)) {
      this.close();
    }
  }

  private toSuggestions(results: any[]): Suggestion[] {
    return results
      .filter((item) => KINDS[item.media_type])
      .slice(0, 6)
      .map((item) => {
        const image = item.poster_path ?? item.profile_path ?? null;
        return {
          link: ['/', item.media_type, item.id],
          title: item.title || item.name,
          kind: KINDS[item.media_type],
          year: (item.release_date || item.first_air_date || '').slice(0, 4),
          image: getFullImageUrl(image, 'w92'),
        };
      });
  }
}
