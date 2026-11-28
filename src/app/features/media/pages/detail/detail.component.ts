import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  BehaviorSubject,
  catchError,
  combineLatest,
  map,
  Observable,
  of,
  shareReplay,
  switchMap,
} from 'rxjs';
import { CastResponse } from 'src/app/core/model/credit';
import { AccountList, MediaType, Season } from 'src/app/core/model/media';
import { MovieDetail, MovieState } from 'src/app/core/model/movieDetail';
import { SectionModel, SubInfoSidebarConfig } from 'src/app/core/model/section';
import { GlobalFeedbackService } from 'src/app/core/services/feedback.service';
import { MediaService } from 'src/app/core/services/media.service';
import { getBackdropGradientFromImage } from 'src/app/core/utils/backdrop-color.utils';
import { DETAIL_SECTIONS } from 'src/app/core/utils/constants/mock-data';
import {
  avatarUrl,
  getFullImageUrl,
  loadSocialLinks,
  withImages,
} from 'src/app/core/utils/img.utils';
import { LoadState, toLoadState } from 'src/app/core/utils/load-state';
import { cloneSections } from 'src/app/core/utils/section.utils';

const TAB_LABELS: Record<string, string> = {
  cast: 'Cast',
  season: 'Seasons',
  social: 'Reviews',
  media: 'Media',
};

interface DetailMedia {
  videos: any[];
  backdrops: any[];
  posters: any[];
}

interface DetailView {
  detail: MovieDetail;
  title: string;
  year: string;
  chips: string[];
  tabs: { key: string; label: string }[];
  activeTab: string;
  gradient$: Observable<string>;
  sections: SectionModel[];
  sidebar: SubInfoSidebarConfig;
  media: DetailMedia;
  state: MovieState;
}

@Component({
  selector: 'app-media-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetailComponent {
  readonly mediaType: MediaType = this.route.snapshot.data['mediaType'];
  trailerKey = '';
  isTrailerModalOpen = false;

  private readonly reload$ = new BehaviorSubject<void>(undefined);
  readonly vm$: Observable<LoadState<DetailView>> = combineLatest([
    this.route.paramMap,
    this.reload$,
  ]).pipe(
    switchMap(([params]) =>
      this.loadView(params.get('id') ?? '').pipe(toLoadState())
    ),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  constructor(
    private route: ActivatedRoute,
    private media: MediaService,
    private feedback: GlobalFeedbackService,
    private cd: ChangeDetectorRef
  ) {}

  selectTab(view: DetailView, key: string): void {
    view.activeTab = key;
  }

  retry(): void {
    this.reload$.next();
  }

  playTrailer(id: string): void {
    this.media.getBestTrailerKey(this.mediaType, id).subscribe({
      next: (key) => {
        if (!key) {
          this.feedback.show('No trailer available', 'info');
          return;
        }
        this.trailerKey = key;
        this.isTrailerModalOpen = true;
        this.cd.markForCheck();
      },
    });
  }

  toggle(list: AccountList, view: DetailView): void {
    const value = !view.state[list];
    this.media
      .setInList(list, this.mediaType, view.detail.id, value)
      .subscribe({
        next: (res) => {
          if (!res.success) return;
          view.state = { ...view.state, [list]: value };
          this.feedback.show(res.status_message);
          this.cd.markForCheck();
        },
        error: (err) =>
          this.feedback.show(err.error?.status_message ?? 'Failed', 'error'),
      });
  }

  filterMedia(view: DetailView, sectionKey: string, value: string): void {
    if (sectionKey !== 'media') return;
    const section = view.sections.find((s) => s.key === 'media');
    if (section) section.data = this.pickMedia(view.media, value);
  }

  private pickMedia(media: DetailMedia, value: string): any[] {
    switch (value) {
      case 'video':
        return media.videos;
      case 'backdrop':
        return media.backdrops;
      case 'poster':
        return media.posters;
      default:
        return [media.videos[0], media.backdrops[0], media.posters[0]].filter(
          Boolean
        );
    }
  }

  private loadView(id: string): Observable<DetailView> {
    const type = this.mediaType;
    const emptyCredits: CastResponse = { id: 0, cast: [], crew: [] };

    // chỉ detail là bắt buộc, phần phụ lỗi thì để trống
    return combineLatest({
      detail: this.media.getDetail(type, id),
      credits: this.media
        .getCredits(type, id)
        .pipe(catchError(() => of(emptyCredits))),
      social: this.media
        .getExternalIds(type, id)
        .pipe(catchError(() => of({}))),
      keywords: this.media
        .getKeywords(type, id)
        .pipe(catchError(() => of([] as string[]))),
      recommend: this.media.getRecommendations(type, id).pipe(
        map((res) => res.results),
        catchError(() => of([]))
      ),
      reviews: this.media.getReviews(type, id, 1).pipe(
        map((res) => res.results),
        catchError(() => of([]))
      ),
      images: this.media
        .getImages(type, id)
        .pipe(catchError(() => of({ backdrops: [], posters: [] }))),
      videos: this.media.getVideos(type, id).pipe(catchError(() => of([]))),
      state: this.media
        .getAccountState(type, id)
        .pipe(
          catchError(() =>
            of({ id, favorite: false, watchlist: false, rated: false })
          )
        ),
    }).pipe(
      map((res) => {
        const detail: MovieDetail = {
          ...res.detail,
          poster_path: getFullImageUrl(res.detail.poster_path),
          backdrop_path: getFullImageUrl(res.detail.backdrop_path, 'w1920'),
        };
        const media: DetailMedia = {
          videos: res.videos.map((v) => ({ ...v, type: 'video' })),
          backdrops: res.images.backdrops.map((i) => ({
            ...i,
            type: 'image',
            file_path: getFullImageUrl(i.file_path, 'w780'),
          })),
          posters: res.images.posters.map((i) => ({
            ...i,
            type: 'image',
            file_path: getFullImageUrl(i.file_path, 'w200'),
          })),
        };

        const data: Record<string, any[]> = {
          cast: res.credits.cast.map((c) => ({
            ...c,
            profile_path: avatarUrl(c),
          })),
          season: this.currentSeason(detail),
          social: res.reviews,
          media: this.pickMedia(media, 'popular'),
          recommend: res.recommend.map((m) => withImages(m)),
        };
        const sections = cloneSections(DETAIL_SECTIONS).filter(
          (s) => s.key !== 'season' || type === 'tv'
        );
        sections.forEach((s) => (s.data = data[s.key] ?? []));

        const names = (detail.genres ?? []).map((g) => g.name);
        const date =
          (type === 'tv' ? detail.first_air_date : detail.release_date) ?? '';

        return {
          detail,
          title: (type === 'tv' ? detail.name : detail.title) ?? '',
          year: date.slice(0, 4),
          chips: [date.slice(0, 4), this.length(detail), ...names].filter(
            Boolean
          ),
          tabs: sections
            .filter((s) => s.key !== 'recommend')
            .map((s) => ({ key: s.key, label: TAB_LABELS[s.key] })),
          activeTab: 'cast',
          gradient$: new Observable<string>((observer) => {
            getBackdropGradientFromImage(detail.backdrop_path!, (gradient) => {
              observer.next(gradient);
              observer.complete();
            });
          }),
          sections,
          sidebar: {
            socialLinks: loadSocialLinks(res.social),
            keywords: res.keywords,
            items: [
              { label: 'Status', value: detail.status },
              { label: type === 'tv' ? 'First Aired' : 'Release', value: date },
              {
                label: 'Original Language',
                value: detail.original_language,
              },
              // tv không có budget / revenue
              ...(type === 'movie'
                ? [
                    {
                      label: 'Budget',
                      value: detail.budget,
                      isCurrency: true,
                    },
                    {
                      label: 'Revenue',
                      value: detail.revenue,
                      isCurrency: true,
                    },
                  ]
                : []),
            ],
          },
          media,
          state: res.state,
        };
      })
    );
  }

  // movie hiện thời lượng, tv hiện số season
  private length(detail: MovieDetail): string {
    if (this.mediaType === 'tv') {
      const count = detail.number_of_seasons ?? 0;
      return count ? `${count} season${count > 1 ? 's' : ''}` : '';
    }
    if (!detail.runtime) return '';
    const hours = Math.floor(detail.runtime / 60);
    const minutes = detail.runtime % 60;
    return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
  }

  private currentSeason(detail: MovieDetail): Season[] {
    const seasons = (detail.seasons ?? []).filter((s) => s.season_number > 0);
    const current =
      seasons.find(
        (s) => s.season_number === detail.last_episode_to_air?.season_number
      ) ?? seasons[seasons.length - 1];
    return current
      ? [{ ...current, poster_path: getFullImageUrl(current.poster_path) }]
      : [];
  }
}
