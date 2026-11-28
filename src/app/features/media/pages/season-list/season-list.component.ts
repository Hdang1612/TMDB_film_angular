import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject, combineLatest, map, Observable, switchMap } from 'rxjs';
import { Episode } from 'src/app/core/model/media';
import { MediaService } from 'src/app/core/services/media.service';
import { getFullImageUrl } from 'src/app/core/utils/img.utils';
import { LoadState, toLoadState } from 'src/app/core/utils/load-state';

@Component({
  selector: 'app-season-list',
  templateUrl: './season-list.component.html',
  styleUrls: ['./season-list.component.scss'],
})
export class SeasonListComponent {
  openSeason: number | null = null;
  episodes$?: Observable<LoadState<Episode[]>>;
  private readonly reload$ = new BehaviorSubject<void>(undefined);

  readonly vm$ = combineLatest([
    this.route.parent!.paramMap,
    this.reload$,
  ]).pipe(
    switchMap(([params]) => {
      const id = params.get('id') ?? '';
      return this.media.getDetail('tv', id).pipe(
        map((detail) => ({
          id,
          seasons: (detail.seasons ?? []).map((season) => ({
            ...season,
            poster_path: getFullImageUrl(season.poster_path, 'w200'),
          })),
        })),
        toLoadState()
      );
    })
  );

  constructor(private route: ActivatedRoute, private media: MediaService) {}

  toggle(id: string, season: number): void {
    if (this.openSeason === season) {
      this.openSeason = null;
      return;
    }
    this.openSeason = season;
    this.episodes$ = this.media
      .getSeasonEpisodes(id, season)
      .pipe(toLoadState());
  }

  retry(): void {
    this.reload$.next();
  }
}
