import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss'],
})
export class FooterComponent {
  readonly year = new Date().getFullYear();
  readonly links = [
    { label: 'Movies', path: '/movies' },
    { label: 'TV Shows', path: '/tvs' },
    { label: 'People', path: '/person/popular' },
    { label: 'Search', path: '/search' },
  ];
}
