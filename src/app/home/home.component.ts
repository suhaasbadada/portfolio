import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { Category } from '../_models/Project';
import { GraphMotion } from '../services/graph-motion.service';
import { categories, selectedWork, projects } from '../projects';
@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  readonly work = selectedWork;
  readonly count = projects.length;
  readonly categories = categories;
  readonly years = [...new Set(projects.map((p) => p.year))].sort((a, b) => b - a);
  private readonly featured = [
    'mintwakeword',
    'handsfree',
    'strike3',
    'indiana-toxicity-watch',
    'hoosier-prints',
  ];
  private readonly colors: Record<Category, string> = {
    'Applied AI': 'var(--accent)',
    'Web apps': 'var(--primary)',
    'Data & research': 'var(--gold)',
    'Developer tools': 'var(--soft)',
  };
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });
  readonly branch = computed(() => {
    const value = this.params().get('orbit');
    return value &&
      (value === 'all' ||
        this.years.some((y) => String(y) === value) ||
        this.categories.some((c) => c === value))
      ? value
      : 'featured';
  });
  readonly matches = computed(() => {
    const branch = this.branch();
    return branch === 'featured'
      ? this.featured.flatMap((slug) => projects.filter((p) => p.slug === slug))
      : projects.filter((p) => branch === 'all' || branch === String(p.year) || branch === p.category);
  });
  private readonly batchSize = 4;
  readonly pages = computed(() => Math.ceil(this.matches().length / this.batchSize));
  readonly page = computed(() => {
    // Old shared project links predate the page parameter. Reveal their node on dismissal.
    const index = this.matches().findIndex((p) => p.slug === this.params().get('project'));
    if (index >= 0) return Math.floor(index / this.batchSize) + 1;
    const value = Number(this.params().get('page'));
    return Number.isInteger(value) ? Math.min(this.pages(), Math.max(1, value)) : 1;
  });
  readonly start = computed(() => (this.page() - 1) * this.batchSize);
  readonly nodes = computed(() => {
    return this.matches()
      .slice(this.start(), this.start() + this.batchSize)
      .map((project, i) => {
        return {
          ...project,
          x: i % 2 === 0 ? 24 : 76,
          y: [22, 27, 75, 81][i],
          color: this.colors[project.category],
          label: project.slug === 'indiana-toxicity-watch' ? 'Toxicity Watch' : project.name,
        };
      });
  });
  readonly detail = computed(() => projects.find((p) => p.slug === this.params().get('project')));
  closeProject(): void {
    if ((this.location.getState() as { homeDetail?: boolean })?.homeDetail) this.location.back();
    else
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { project: null, page: this.page() === 1 ? null : this.page() },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
  }
  active: string | null = null;
  browse(value: string): void {
    this.updateGraph(value, 1);
  }
  turn(direction: number): void {
    if (this.pages() < 2) return;
    this.updateGraph(this.branch(), 1 + ((this.page() - 1 + direction + this.pages()) % this.pages()));
  }
  private updateGraph(branch: string, page: number): void {
    this.active = null;
    this.pointer = null;
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { orbit: branch === 'featured' ? null : branch, page: page === 1 ? null : page },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
  get caption(): string {
    const p = this.nodes().find((n) => n.slug === this.active);
    return p ? `${p.name} · ${p.year} · ${p.category}` : 'Pick a node to open a project.';
  }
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
