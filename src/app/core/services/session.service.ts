import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { environment } from 'src/environments/environment';
import { UserProfile } from '../model/media';

const PROFILE_KEY = 'userProfile';
const SIGNED_OUT_KEY = 'signedOut';

/**
 * App chưa có đăng nhập thật (token và accountId cố định), nên "đăng xuất"
 * chỉ ẩn thông tin tài khoản và khoá thao tác favorite/watchlist trên máy này.
 */
@Injectable({ providedIn: 'root' })
export class SessionService {
  readonly user$ = new BehaviorSubject<UserProfile | null>(this.readProfile());
  readonly signedOut$ = new BehaviorSubject<boolean>(
    localStorage.getItem(SIGNED_OUT_KEY) === '1'
  );
  private loading = false;

  constructor(private http: HttpClient) {}

  get signedOut(): boolean {
    return this.signedOut$.value;
  }

  load(): void {
    if (this.signedOut || this.user$.value || this.loading) return;
    this.loading = true;
    this.http
      .get<UserProfile>(
        `${environment.baseUrlMovie}account/${environment.accountId}`
      )
      .subscribe({
        next: (profile) => {
          this.loading = false;
          if (this.signedOut) return;
          localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
          this.user$.next(profile);
        },
        error: () => (this.loading = false),
      });
  }

  logout(): void {
    localStorage.setItem(SIGNED_OUT_KEY, '1');
    localStorage.removeItem(PROFILE_KEY);
    this.signedOut$.next(true);
    this.user$.next(null);
  }

  signIn(): void {
    localStorage.removeItem(SIGNED_OUT_KEY);
    this.signedOut$.next(false);
    this.load();
  }

  private readProfile(): UserProfile | null {
    try {
      return JSON.parse(localStorage.getItem(PROFILE_KEY) ?? 'null');
    } catch {
      return null;
    }
  }
}
