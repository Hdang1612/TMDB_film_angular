import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject, combineLatest, switchMap } from 'rxjs';
import { toLoadState } from 'src/app/core/utils/load-state';
import { ReviewApiService } from '../../services/review-api.service';

@Component({
  selector: 'app-review-detail',
  templateUrl: './review-detail.component.html',
  styleUrls: ['./review-detail.component.scss'],
})
export class ReviewDetailComponent {
  private readonly reload$ = new BehaviorSubject<void>(undefined);

  readonly vm$ = combineLatest([this.route.paramMap, this.reload$]).pipe(
    switchMap(([params]) =>
      this.reviews.getDetail(params.get('id') ?? '').pipe(toLoadState())
    )
  );

  constructor(
    private reviews: ReviewApiService,
    private route: ActivatedRoute
  ) {}

  retry(): void {
    this.reload$.next();
  }
}
