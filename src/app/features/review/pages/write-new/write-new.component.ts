import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MediaType } from 'src/app/core/model/media';
import { GlobalFeedbackService } from 'src/app/core/services/feedback.service';
import { ReviewDraftService } from 'src/app/core/services/review-draft.service';

@Component({
  selector: 'app-write-new',
  templateUrl: './write-new.component.html',
  styleUrls: ['./write-new.component.scss'],
})
export class WriteNewComponent implements OnInit {
  readonly ratings = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  readonly minLength = 10;
  readonly form = this.fb.group({
    rating: [null],
    content: ['', [Validators.required, Validators.minLength(this.minLength)]],
  });
  id: string | null = null;
  mediaType: MediaType = 'movie';
  hasDraft = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private drafts: ReviewDraftService,
    private feedback: GlobalFeedbackService
  ) {}

  ngOnInit(): void {
    const params = this.route.snapshot.queryParamMap;
    this.id = params.get('movieId');
    this.mediaType = params.get('mediaType') === 'tv' ? 'tv' : 'movie';
    const draft = this.id ? this.drafts.get(this.mediaType, this.id) : null;
    if (draft) {
      this.hasDraft = true;
      this.form.patchValue({ rating: draft.rating, content: draft.content });
    }
  }

  save(): void {
    const content: string = (this.form.value.content ?? '').trim();
    if (!this.id || content.length < this.minLength) {
      this.form.markAllAsTouched();
      return;
    }
    this.drafts.save(this.mediaType, this.id, content, this.form.value.rating);
    this.feedback.show('Review saved on this device');
    this.back();
  }

  remove(): void {
    if (!this.id) return;
    this.drafts.remove(this.mediaType, this.id);
    this.feedback.show('Review deleted', 'info');
    this.back();
  }

  private back(): void {
    this.router.navigate(['/', this.mediaType, this.id, 'social']);
  }
}
