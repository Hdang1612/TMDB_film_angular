import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { catchError, map, of, switchMap } from 'rxjs';
import { MediaService } from 'src/app/core/services/media.service';
import { getFullImageUrl } from 'src/app/core/utils/img.utils';

@Component({
  selector: 'app-review-layout',
  templateUrl: './review-layout.component.html',
  styleUrls: ['./review-layout.component.scss'],
})
export class ReviewLayoutComponent {
  // header phim là tuỳ chọn: thiếu movieId thì chỉ hiện nội dung review
  readonly movie$ = this.route.queryParamMap.pipe(
    switchMap((params) => {
      const id = params.get('movieId');
      if (!id) return of(null);
      const type = params.get('mediaType') === 'tv' ? 'tv' : 'movie';
      return this.media.getDetail(type, id).pipe(
        map((res) => ({
          link: ['/', type, id],
          title: res.title || res.name,
          date: res.release_date || res.first_air_date,
          poster: getFullImageUrl(res.poster_path),
        })),
        catchError(() => of(null))
      );
    })
  );

  constructor(private route: ActivatedRoute, private media: MediaService) {}
}
