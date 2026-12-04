import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class GraphMotion {
  readonly paused = signal(false);
  toggle(): void {
    this.paused.update((value) => !value);
  }
}
