import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-state-message',
  template: `
    <div class="state">
      <p>{{ message }}</p>
      <button type="button" class="btn" *ngIf="retryable" (click)="retry.emit()">
        Try again
      </button>
    </div>
  `,
  styles: [
    `
      .state {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1.6rem;
        padding: 6rem 2rem;
        font-size: 1.6rem;
        text-align: center;
        width: 100%;
      }
    `,
  ],
})
export class StateMessageComponent {
  @Input() message = 'Something went wrong.';
  @Input() retryable = false;
  @Output() retry = new EventEmitter<void>();
}
