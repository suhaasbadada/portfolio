import { Component, inject } from '@angular/core';
import { GraphMotion } from '../services/graph-motion.service';
import { selectedWork, projects } from '../projects';
@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  readonly work = selectedWork;
  readonly count = projects.length;
  readonly nodes = [
    { name: 'HandsFree', slug: 'handsfree', hint: 'Turn speech into text on a Mac', color: 'var(--primary)' },
    { name: 'Strike3', slug: 'strike3', hint: 'Read and compress a page of text', color: 'var(--accent)' },
    {
      name: 'Toxicity Watch',
      slug: 'indiana-toxicity-watch',
      hint: 'Explore chemical releases in Indiana',
      color: 'var(--gold)',
    },
    {
      name: 'Hoosier Prints',
      slug: 'hoosier-prints',
      hint: 'Find a printer on campus',
      color: 'var(--primary)',
    },
  ];
  readonly spots = [
    { x: 24, y: 22 },
    { x: 76, y: 27 },
    { x: 22, y: 75 },
    { x: 76, y: 81 },
  ];
  active: number | null = null;
  pointer: { x: number; y: number } | null = null;
  readonly motion = inject(GraphMotion);

  trace(event: PointerEvent): void {
    if (event.pointerType === 'touch' || this.motion.paused()) return;
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.pointer = {
      x: ((event.clientX - rect.left) * 100) / rect.width,
      y: ((event.clientY - rect.top) * 100) / rect.height,
    };
  }
}
