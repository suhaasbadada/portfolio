import { DOCUMENT } from '@angular/common';
import { Component, ElementRef, ViewChild, inject } from '@angular/core';
import { GraphMotion } from './services/graph-motion.service';

@Component({
  selector: 'app-root',
  standalone: false,
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  readonly motion = inject(GraphMotion);
  // Fixed coordinates also make the first server-rendered frame match the browser.
  readonly stars = [
    [8, 134],
    [90, 66],
    [179, 112],
    [102, 207],
    [19, 282],
    [165, 321],
    [55, 416],
    [193, 501],
    [41, 594],
    [221, 669],
    [116, 755],
    [3, 876],
    [976, 70],
    [1083, 152],
    [1178, 83],
    [1207, 261],
    [1048, 303],
    [1149, 416],
    [996, 493],
    [1226, 561],
    [1095, 664],
    [1234, 792],
    [1008, 857],
  ];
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
