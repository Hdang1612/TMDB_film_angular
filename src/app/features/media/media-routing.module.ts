import { NgModule } from '@angular/core';
import { Route, RouterModule, Routes } from '@angular/router';
import { MediaType } from 'src/app/core/model/media';
import { CastListComponent } from './pages/cast-list/cast-list.component';
import { DetailLayoutComponent } from './pages/detail-layout/detail-layout.component';
import { DetailComponent } from './pages/detail/detail.component';
import { HomeComponent } from './pages/home/home.component';
import { LayoutComponent } from './pages/layout/layout.component';
import { MediaListComponent } from './pages/media-list/media-list.component';
import { ReviewListComponent } from './pages/review-list/review-list.component';
import { SearchComponent } from './pages/search/search.component';
import { SeasonListComponent } from './pages/season-list/season-list.component';

// movie và tv dùng chung component, khác nhau ở data.mediaType
function mediaRoutes(mediaType: MediaType, list: string): Route[] {
  const data = { mediaType };
  const seasonRoutes: Route[] =
    mediaType === 'tv'
      ? [{ path: 'season', component: SeasonListComponent, data }]
      : [];

  return [
    {
      path: `${mediaType}/:id`,
      children: [
        { path: '', pathMatch: 'full', component: DetailComponent, data },
        {
          path: '',
          component: DetailLayoutComponent,
          data,
          children: [
            { path: 'cast', component: CastListComponent, data },
            { path: 'social', component: ReviewListComponent, data },
            ...seasonRoutes,
          ],
        },
      ],
    },
    { path: list, component: MediaListComponent, data },
    { path: `${list}/:type`, component: MediaListComponent, data },
  ];
}

const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      { path: '', pathMatch: 'full', component: HomeComponent },
      { path: 'search', component: SearchComponent },
      ...mediaRoutes('movie', 'movies'),
      ...mediaRoutes('tv', 'tvs'),
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MediaRoutingModule {}
