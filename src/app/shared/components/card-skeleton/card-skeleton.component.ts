import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-card-skeleton',
  template: `
    <div class="card" *ngFor="let item of items">
      <div class="poster shimmer"></div>
      <div class="line shimmer"></div>
    </div>
  `,
  styleUrls: ['./card-skeleton.component.scss'],
})
export class CardSkeletonComponent {
  items: number[] = Array(8).fill(0);

  @Input() set count(value: number) {
    this.items = Array(value).fill(0);
  }
}
