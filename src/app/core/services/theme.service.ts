import { DOCUMENT } from '@angular/common';
import { Inject, Injectable } from '@angular/core';

export type Theme = 'dark' | 'light';
const KEY = 'theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  theme: Theme = localStorage.getItem(KEY) === 'light' ? 'light' : 'dark';

  constructor(@Inject(DOCUMENT) private document: Document) {
    this.apply();
  }

  toggle(): void {
    this.theme = this.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem(KEY, this.theme);
    this.apply();
  }

  private apply(): void {
    this.document.documentElement.setAttribute('data-theme', this.theme);
  }
}
