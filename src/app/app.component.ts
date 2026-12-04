import { DOCUMENT } from '@angular/common';
import { Component, DestroyRef, ElementRef, NgZone, ViewChild, afterNextRender, inject } from '@angular/core';
import { animateMesh } from './background-mesh';

@Component({
  selector: 'app-root',
  standalone: false,
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  @ViewChild('sky', { static: true }) sky!: ElementRef<HTMLCanvasElement>;
  constructor() {
    const zone = inject(NgZone), destroy = inject(DestroyRef);
    afterNextRender(() => zone.runOutsideAngular(() => destroy.onDestroy(animateMesh(this.sky.nativeElement))));
  }
  private readonly doc = inject(DOCUMENT);
  @ViewChild('content', { static: true }) main!: ElementRef<HTMLElement>;
  private first = true;
  onPageChange(): void {
    if (!this.first && this.doc.defaultView) {
      this.main.nativeElement.focus({ preventScroll: true });
      this.doc.defaultView.scrollTo(0, 0);
    }
    this.first = false;
  }
}
