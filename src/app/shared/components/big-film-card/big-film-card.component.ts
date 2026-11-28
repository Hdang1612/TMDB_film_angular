import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Router } from '@angular/router';
import { AccountList, MediaType } from 'src/app/core/model/media';
import { GlobalFeedbackService } from 'src/app/core/services/feedback.service';
import { MediaService } from 'src/app/core/services/media.service';

@Component({
  selector: 'app-big-film-card',
  templateUrl: './big-film-card.component.html',
  styleUrls: ['./big-film-card.component.scss'],
})
export class BigFilmCardComponent {
  @Input() film!: any;
  @Input() type: MediaType = 'movie';
  /** chỉ trang favorite / watchlist mới truyền, khi đó có nút xoá */
  @Input() listType: AccountList | null = null;
  @Output() removed = new EventEmitter<void>();

  constructor(
    private router: Router,
    private media: MediaService,
    private feedBack: GlobalFeedbackService
  ) {}

  navigate(): void {
    this.router.navigate(['/', this.type, this.film.id]);
  }

  remove(): void {
    if (!this.listType) return;
    this.media
      .setInList(this.listType, this.type, this.film.id, false)
      .subscribe({
        next: (res) => {
          this.feedBack.show(res.status_message);
          this.removed.emit();
        },
        error: (err) =>
          this.feedBack.show(err.error?.status_message ?? 'Failed', 'error'),
      });
  }
}
