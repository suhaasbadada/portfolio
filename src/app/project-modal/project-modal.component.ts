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
import { ProjectTitleComponent } from '../project-title.component';
@Component({
  selector: 'app-project-modal',
  standalone: true,
  imports: [ProjectTitleComponent],
  templateUrl: './project-modal.component.html',
  styleUrl: './project-modal.component.css',
})
export class ProjectModalComponent implements OnDestroy {
  @Input({ required: true }) project!: Project;
  @Output() dismiss = new EventEmitter<void>();
  @ViewChild('dialog') dialog!: ElementRef<HTMLDialogElement>;
  private readonly doc = inject(DOCUMENT);
  index = 0;
  private opener: HTMLElement | null = null;
  constructor() {
    afterNextRender(() => {
      const active = this.doc.activeElement;
      if (active instanceof HTMLElement && active !== this.doc.body) this.opener = active;
      this.dialog.nativeElement.showModal();
    });
  }
  onDialogClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.dismiss.emit();
  }
  step(by: number): void {
    this.index = (this.index + by + this.project.pictures.length) % this.project.pictures.length;
  }
  ngOnDestroy(): void {
    if (!this.dialog?.nativeElement.open) return;
    // Restore focus after Angular has removed the dialog and updated the graph.
    const opener =
      this.opener ?? this.doc.getElementById('open-' + this.project.slug) ??
      this.doc.getElementById('archive-count') ??
      this.doc.getElementById('orbit-view');
    queueMicrotask(() => {
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    });
  }
}
