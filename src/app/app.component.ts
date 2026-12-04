import { DOCUMENT } from '@angular/common';
import { Component, ElementRef, ViewChild, inject } from '@angular/core';

@Component({
  selector: 'app-root',
  standalone: false,
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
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
