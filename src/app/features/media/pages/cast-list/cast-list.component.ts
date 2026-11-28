import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject, combineLatest, map, switchMap } from 'rxjs';
import { MediaType } from 'src/app/core/model/media';
import { MediaService } from 'src/app/core/services/media.service';
import { avatarUrl } from 'src/app/core/utils/img.utils';
import { toLoadState } from 'src/app/core/utils/load-state';

@Component({
  selector: 'app-media-cast-list',
  templateUrl: './cast-list.component.html',
  styleUrls: ['./cast-list.component.scss'],
})
export class CastListComponent {
  private readonly mediaType: MediaType =
    this.route.snapshot.data['mediaType'];
  private readonly reload$ = new BehaviorSubject<void>(undefined);

  readonly vm$ = combineLatest([
    this.route.parent!.paramMap,
    this.reload$,
  ]).pipe(
    switchMap(([params]) =>
      this.media.getCredits(this.mediaType, params.get('id') ?? '').pipe(
        map((res) => ({
          cast: res.cast.map((c) => ({ ...c, profile_path: avatarUrl(c) })),
          crew: res.crew.map((c) => ({ ...c, profile_path: avatarUrl(c) })),
        })),
        toLoadState()
      )
    )
  );

  constructor(private route: ActivatedRoute, private media: MediaService) {}

  retry(): void {
    this.reload$.next();
  }
}
