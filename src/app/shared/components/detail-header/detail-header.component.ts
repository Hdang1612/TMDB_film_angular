import { Component, Input, OnInit } from '@angular/core';
import { MediaType } from 'src/app/core/model/media';
import { MovieDetail } from 'src/app/core/model/movieDetail';
import { MediaService } from 'src/app/core/services/media.service';
import { getBackdropGradientFromImage } from 'src/app/core/utils/backdrop-color.utils';
import { getFullImageUrl } from 'src/app/core/utils/img.utils';

@Component({
  selector: 'app-detail-header',
  templateUrl: './detail-header.component.html',
  styleUrls: ['./detail-header.component.scss'],
})
export class DetailHeaderComponent implements OnInit {
  @Input() id!: string;
  @Input() mediaType: MediaType = 'movie';
  detail?: MovieDetail;
  backdropGradient = '';

  constructor(private media: MediaService) {}

  ngOnInit(): void {
    this.media.getDetail(this.mediaType, this.id).subscribe({
      next: (res) => {
        this.detail = res;
        if (!res.backdrop_path) return;
        getBackdropGradientFromImage(
          getFullImageUrl(res.backdrop_path, 'w1920'),
          (gradient) => (this.backdropGradient = gradient)
        );
      },
    });
  }
}
