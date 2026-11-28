import { NgModule } from '@angular/core';
import { SharedModule } from 'src/app/shared/shared.module';
import { MediaRoutingModule } from './media-routing.module';
import { CastListComponent } from './pages/cast-list/cast-list.component';
import { DetailLayoutComponent } from './pages/detail-layout/detail-layout.component';
import { DetailComponent } from './pages/detail/detail.component';
import { HeroComponent } from './pages/home/hero/hero.component';
import { HomeComponent } from './pages/home/home.component';
import { LayoutComponent } from './pages/layout/layout.component';
import { MediaListComponent } from './pages/media-list/media-list.component';
import { ReviewListComponent } from './pages/review-list/review-list.component';
import { SearchComponent } from './pages/search/search.component';
import { SeasonListComponent } from './pages/season-list/season-list.component';

@NgModule({
  declarations: [
    CastListComponent,
    DetailLayoutComponent,
    DetailComponent,
    HeroComponent,
    HomeComponent,
    LayoutComponent,
    MediaListComponent,
    ReviewListComponent,
    SearchComponent,
    SeasonListComponent,
  ],
  imports: [MediaRoutingModule, SharedModule],
})
export class MediaModule {}
