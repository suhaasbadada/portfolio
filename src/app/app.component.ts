import { DOCUMENT } from '@angular/common';
import { Component, ElementRef, ViewChild, afterNextRender, inject } from '@angular/core';

@Component({
  selector: 'app-root',
  standalone: false,
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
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
  // Both the connecting lines and dots use the same animated SVG coordinate system.
  readonly skyBranches = [
    { stars: this.stars.slice(0, 12), path: 'M8 134 90 66 179 112 102 207 8 134 M102 207 19 282 165 321 102 207 M19 282 55 416 165 321 M55 416 193 501 41 594 55 416 M41 594 221 669 116 755 3 876 M41 594 116 755' },
    { stars: this.stars.slice(12), path: 'M976 70 1083 152 1178 83 1207 261 1083 152 1048 303 1207 261 1149 416 1048 303 M1149 416 996 493 1226 561 1149 416 M996 493 1095 664 1226 561 1234 792 1095 664 1008 857' },
  ];
  @ViewChild('sky') sky!: ElementRef<SVGSVGElement>;
  constructor() {
    afterNextRender(() => {
      for (const branch of this.sky.nativeElement.querySelectorAll('g')) {
        // Choose independent headings and tempos once; CSS handles every frame.
        const angle = Math.random() * 2 * Math.PI;
        branch.style.setProperty('--dx', `${Math.cos(angle) * 26}px`);
        branch.style.setProperty('--dy', `${Math.sin(angle) * 26}px`);
        branch.style.setProperty('--turn-x', `${-Math.sin(angle) * 20}px`);
        branch.style.setProperty('--turn-y', `${Math.cos(angle) * 20}px`);
        branch.style.setProperty('--period', `${18 + Math.random() * 8}s`);
      }
    });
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
