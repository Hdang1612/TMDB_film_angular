import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { catchError, map, Observable, of } from 'rxjs';
import { MediaType } from 'src/app/core/model/media';
import { MediaService } from 'src/app/core/services/media.service';
import { buildFilters, DEFAULT_FILTERS, FilterValue } from './build-filters';

@Component({
  selector: 'app-filter-bar',
  templateUrl: './filter-bar.component.html',
  styleUrls: ['./filter-bar.component.scss'],
})
export class FilterBarComponent implements OnInit, OnChanges {
  @Input() mediaType: MediaType = 'movie';
  /** đổi giá trị này (ví dụ đổi danh sách) thì bộ lọc được xoá */
  @Input() resetKey = '';
  /** null nghĩa là không lọc gì */
  @Output() filtersChange = new EventEmitter<Record<string, string> | null>();

  readonly sortOptions = [
    { label: 'Most popular', value: 'popularity.desc' },
    { label: 'Least popular', value: 'popularity.asc' },
    { label: 'Highest rated', value: 'vote_average.desc' },
    { label: 'Lowest rated', value: 'vote_average.asc' },
    { label: 'Newest', value: 'release_date.desc' },
    { label: 'Oldest', value: 'release_date.asc' },
  ];
  value: FilterValue = this.defaults();
  isPanelOpen = false;
  genres$!: Observable<{ id: number; name: string }[]>;
  languages$!: Observable<{ code: string; name: string }[]>;

  constructor(private media: MediaService) {}

  ngOnInit(): void {
    this.genres$ = this.media.getGenres(this.mediaType).pipe(
      map((res) => res.genres),
      catchError(() => of([]))
    );
    this.languages$ = this.media.getLanguages().pipe(
      map((res) =>
        res
          .map((l) => ({ code: l.iso_639_1, name: l.english_name }))
          .sort((a, b) => a.name.localeCompare(b.name))
      ),
      catchError(() => of([]))
    );
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['resetKey'] && !changes['resetKey'].firstChange) {
      this.value = this.defaults();
      this.isPanelOpen = false;
    }
  }

  get activeCount(): number {
    const { from, to, language } = this.value;
    return [from, to, language].filter(Boolean).length;
  }

  get isDirty(): boolean {
    return buildFilters(this.value, this.mediaType) !== null;
  }

  update(patch: Partial<FilterValue>): void {
    this.value = { ...this.value, ...patch };
    this.filtersChange.emit(buildFilters(this.value, this.mediaType));
  }

  toggleGenre(id: number): void {
    const { genres } = this.value;
    this.update({
      genres: genres.includes(id)
        ? genres.filter((g) => g !== id)
        : [...genres, id],
    });
  }

  reset(): void {
    this.isPanelOpen = false;
    this.update(this.defaults());
  }

  @HostListener('document:keydown.escape')
  closePanel(): void {
    this.isPanelOpen = false;
  }

  private defaults(): FilterValue {
    return { ...DEFAULT_FILTERS, genres: [] };
  }
}
