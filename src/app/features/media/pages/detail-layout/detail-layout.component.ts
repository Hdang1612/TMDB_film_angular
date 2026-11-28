import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { MediaType } from 'src/app/core/model/media';

@Component({
  selector: 'app-detail-layout',
  templateUrl: './detail-layout.component.html',
  styleUrls: ['./detail-layout.component.scss'],
})
export class DetailLayoutComponent {
  readonly mediaType: MediaType = this.route.snapshot.data['mediaType'];
  readonly id$ = this.route.paramMap.pipe(map((params) => params.get('id')));

  constructor(private route: ActivatedRoute) {}
}
