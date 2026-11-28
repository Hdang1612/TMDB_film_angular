import { Component } from '@angular/core';
import { BehaviorSubject, map, switchMap } from 'rxjs';
import { capPages, getFullImageUrl } from 'src/app/core/utils/img.utils';
import { toLoadState } from 'src/app/core/utils/load-state';
import { PersonService } from '../../services/person.service';

@Component({
  selector: 'app-cast-list',
  templateUrl: './cast-list.component.html',
  styleUrls: ['./cast-list.component.scss'],
})
export class CastListComponent {
  private readonly page$ = new BehaviorSubject<number>(1);

  readonly vm$ = this.page$.pipe(
    switchMap((page) =>
      this.people.getPopularPeople(page).pipe(
        map((res) => ({
          items: res.results.map((person) => ({
            ...person,
            profile_path: getFullImageUrl(person.profile_path),
            list_film: person.known_for
              .map((work) => work.title || work.name)
              .join(', '),
          })),
          totalPages: capPages(res.total_pages),
        })),
        toLoadState(),
        map((state) => ({ ...state, page }))
      )
    )
  );

  constructor(private people: PersonService) {}

  paginate(page: number): void {
    this.page$.next(page);
    window.scrollTo({ top: 0 });
  }
}
