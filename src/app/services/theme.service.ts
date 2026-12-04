import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly doc = inject(DOCUMENT);
  get dark(): boolean {
    return this.doc.documentElement.dataset['theme'] !== 'light';
  }
  toggle(): void {
    const dark = !this.dark;
    this.doc.documentElement.dataset['theme'] = dark ? 'dark' : 'light';
    try {
      this.doc.defaultView?.localStorage.setItem('darkMode', String(dark));
    } catch {
      /* Session only. */
    }
  }
}
