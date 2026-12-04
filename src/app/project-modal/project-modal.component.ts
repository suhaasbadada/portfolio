import { DOCUMENT } from '@angular/common';
import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  Output,
  ViewChild,
  afterNextRender,
  inject,
} from '@angular/core';
import { Project } from '../_models/Project';
import { linkLabel } from '../projects';
@Component({
  selector: 'app-project-modal',
  standalone: false,
  templateUrl: './project-modal.component.html',
  styleUrl: './project-modal.component.css',
})
export class ProjectModalComponent implements OnDestroy {
  @Input({ required: true }) project!: Project;
  @Output() dismiss = new EventEmitter<void>();
  @ViewChild('dialog') dialog!: ElementRef<HTMLDialogElement>;
  private readonly doc = inject(DOCUMENT);
  private previous: HTMLElement | null = null;
  readonly linkLabel = linkLabel;
  index = 0;
  constructor() {
    afterNextRender(() => {
      this.previous = this.doc.activeElement as HTMLElement;
      this.dialog.nativeElement.showModal();
    });
  }
  step(by: number): void {
    this.index = (this.index + by + this.project.pictures.length) % this.project.pictures.length;
  }
  ngOnDestroy(): void {
    if (!this.dialog?.nativeElement.open) return;
    this.dialog.nativeElement.close();
    const fallback =
      this.doc.getElementById('open-' + this.project.slug) ?? this.doc.getElementById('archive-count');
    (this.previous?.closest('app-project-card') ? this.previous : fallback)?.focus({ preventScroll: true });
  }
}
