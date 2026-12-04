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
    'Developer tools': 'var(--primary)',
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
  // Each route runs from the portrait through a mesh junction to the project label.
  readonly slots = [
    {
      x: 24,
      y: 22,
      via: [39, 32],
      neighbors: [
        [12, 40],
        [39, 7],
      ],
    },
    {
      x: 76,
      y: 27,
      via: [57, 24],
      neighbors: [
        [93, 12],
        [90, 43],
      ],
    },
    {
      x: 22,
      y: 75,
      via: [32, 52],
      neighbors: [[10, 92]],
    },
    {
      x: 76,
      y: 81,
      via: [63, 58],
      neighbors: [
        [61, 91],
        [91, 60],
        [89, 100],
      ],
    },
  ];
  private readonly batchSize = this.slots.length;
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
          x: this.slots[i].x,
          y: this.slots[i].y,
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
  async browse(value: string, network: HTMLElement): Promise<void> {
    if (await this.updateGraph(value, 1)) network.focus({ preventScroll: true });
  }
  turn(direction: number): void {
    if (this.pages() < 2) return;
    void this.updateGraph(this.branch(), 1 + ((this.page() - 1 + direction + this.pages()) % this.pages()));
  }
  private updateGraph(branch: string, page: number): Promise<boolean> {
    this.active = null;
    return this.router.navigate([], {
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
  readonly motion = inject(GraphMotion);
}
