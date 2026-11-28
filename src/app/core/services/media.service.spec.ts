import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from 'src/environments/environment';
import { MediaService } from './media.service';
import { SessionService } from './session.service';

describe('MediaService', () => {
  let service: MediaService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule] });
    service = TestBed.inject(MediaService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  const url = (path: string) => `${environment.baseUrlMovie}${path}`;

  it('reads movie and tv keywords from their own fields', () => {
    const results: string[][] = [];
    service.getKeywords('movie', '1').subscribe((k) => results.push(k));
    service.getKeywords('tv', '2').subscribe((k) => results.push(k));

    http
      .expectOne(url('movie/1/keywords?language=en-US'))
      .flush({ keywords: [{ name: 'a' }] });
    http
      .expectOne(url('tv/2/keywords?language=en-US'))
      .flush({ results: [{ name: 'b' }] });

    expect(results).toEqual([['a'], ['b']]);
  });

  it('sends the list name as the flag when adding to a list', () => {
    service.setInList('watchlist', 'tv', 5, true).subscribe();

    const req = http.expectOne((r) => r.url.endsWith('/watchlist'));
    expect(req.request.body).toEqual({
      media_type: 'tv',
      media_id: 5,
      watchlist: true,
    });
    req.flush({ success: true });
  });

  it('does not change account lists after logout', () => {
    TestBed.inject(SessionService).logout();
    let message = '';
    service.setInList('favorite', 'movie', 5, true).subscribe({
      error: (err) => (message = err.error.status_message),
    });

    expect(message).toContain('sign in');
  });
});
