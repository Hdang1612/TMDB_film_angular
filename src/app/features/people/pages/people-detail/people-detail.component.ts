import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  BehaviorSubject,
  catchError,
  combineLatest,
  map,
  of,
  switchMap,
} from 'rxjs';
import { PersonDetail } from 'src/app/core/model/credit';
import { SubInfoSidebarConfig } from 'src/app/core/model/section';
import { TrendingFilm } from 'src/app/core/model/trendingMovie';
import { calculateAge } from 'src/app/core/utils/age.utils';
import { PEOPLE_DETAIL_SECTIONS } from 'src/app/core/utils/constants/mock-data';
import { getFullImageUrl, loadSocialLinks } from 'src/app/core/utils/img.utils';
import { toLoadState } from 'src/app/core/utils/load-state';
import { cloneSections } from 'src/app/core/utils/section.utils';
import { PersonService } from '../../services/person.service';

@Component({
  selector: 'app-people-detail',
  templateUrl: './people-detail.component.html',
  styleUrls: ['./people-detail.component.scss'],
})
export class PeopleDetailComponent {
  private readonly reload$ = new BehaviorSubject<void>(undefined);

  readonly vm$ = combineLatest([this.route.paramMap, this.reload$]).pipe(
    switchMap(([params]) => {
      const id = params.get('id') ?? '';
      return combineLatest({
        detail: this.people.getPeopleDetail(id),
        social: this.people.getPeopleSocial(id).pipe(catchError(() => of({}))),
        credits: this.people.getPeopleMovie(id).pipe(
          map((res) => res.cast),
          catchError(() => of([] as TrendingFilm[]))
        ),
      }).pipe(
        map(({ detail, social, credits }) =>
          this.toView(detail, social, credits)
        ),
        toLoadState()
      );
    })
  );

  constructor(
    private people: PersonService,
    private route: ActivatedRoute
  ) {}

  retry(): void {
    this.reload$.next();
  }

  private toView(
    detail: PersonDetail,
    social: object,
    credits: TrendingFilm[]
  ) {
    const works = credits.map((work) => ({
      ...work,
      poster_path: getFullImageUrl(work.poster_path),
    }));
    const data: Record<string, any[]> = {
      bio: [detail.biography],
      'know-for': [...works].sort((a, b) => b.popularity - a.popularity),
      acting: [...works].sort((a, b) =>
        (b.release_date ?? '').localeCompare(a.release_date ?? '')
      ),
    };
    const sections = cloneSections(PEOPLE_DETAIL_SECTIONS);
    sections.forEach((s) => (s.data = data[s.key] ?? []));

    const sidebar: SubInfoSidebarConfig = {
      image: getFullImageUrl(detail.profile_path),
      socialLinks: loadSocialLinks(social),
      keywords: detail.also_known_as ?? [],
      items: [
        { label: 'Known For', value: detail.known_for_department },
        { label: 'Known Credits', value: works.length },
        {
          label: 'Gender',
          value: detail.gender === 1 ? 'Female' : detail.gender === 2 ? 'Male' : 'N/A',
        },
        {
          label: 'Birthday',
          value: detail.birthday
            ? `${detail.birthday} (${calculateAge(detail.birthday)} years old)`
            : 'N/A',
        },
        { label: 'Place of Birth', value: detail.place_of_birth },
      ],
    };

    return { name: detail.name, sections, sidebar };
  }
}
