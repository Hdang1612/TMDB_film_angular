import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BehaviorSubject, map, Observable, switchMap } from 'rxjs';
import { MediaType } from 'src/app/core/model/media';
import { Review } from 'src/app/core/model/review';
import { MediaService } from 'src/app/core/services/media.service';
import {
  ReviewDraft,
  ReviewDraftService,
} from 'src/app/core/services/review-draft.service';
import { capPages } from 'src/app/core/utils/img.utils';
import { LoadState, toLoadState } from 'src/app/core/utils/load-state';

type ReviewView = LoadState<{ reviews: Review[]; totalPages: number }> & {
  id: string;
  page: number;
  draft: ReviewDraft | null;
};

@Component({
  selector: 'app-media-review-list',
  templateUrl: './review-list.component.html',
  styleUrls: ['./review-list.component.scss'],
})
export class ReviewListComponent {
  readonly mediaType: MediaType = this.route.snapshot.data['mediaType'];
  private page$ = new BehaviorSubject<number>(1);

  readonly vm$: Observable<ReviewView> = this.route.parent!.paramMap.pipe(
    switchMap((params) => {
      const id = params.get('id') ?? '';
      this.page$ = new BehaviorSubject<number>(1);
      return this.page$.pipe(
        switchMap((page) =>
          this.media.getReviews(this.mediaType, id, page).pipe(
            map((res) => ({
              reviews: res.results,
              totalPages: capPages(res.total_pages),
            })),
            toLoadState(),
            map((state) => ({
              ...state,
              id,
              page,
              draft: this.drafts.get(this.mediaType, id),
            }))
          )
        )
      );
    })
  );

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private media: MediaService,
    private drafts: ReviewDraftService
  ) {}

  paginate(page: number): void {
    this.page$.next(page);
  }

  write(id: string): void {
    this.router.navigate(['/review/new'], {
      queryParams: { movieId: id, mediaType: this.mediaType },
    });
  }
}
