import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-video-card',
  templateUrl: './video-card.component.html',
  styleUrls: ['./video-card.component.scss'],
})
export class VideoCardComponent {
  @Input() media!: any;
  trailerKey = '';
  isTrailerModalOpen = false;

  get thumbnail(): string {
    return this.media.type === 'video'
      ? `https://img.youtube.com/vi/${this.media.key}/hqdefault.jpg`
      : this.media.file_path;
  }

  play(key: string): void {
    this.trailerKey = key;
    this.isTrailerModalOpen = true;
  }
}
