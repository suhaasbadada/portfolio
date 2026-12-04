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
  private readonly featured = ['handsfree', 'strike3', 'indiana-toxicity-watch', 'hoosier-prints'];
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
  readonly nodes = computed(() => {
    const branch = this.branch();
    const list =
      branch === 'featured'
        ? this.featured.flatMap((slug) => projects.filter((p) => p.slug === slug))
        : projects.filter((p) => branch === 'all' || branch === String(p.year) || branch === p.category);
    const rows = Math.ceil(list.length / 2);
    return list.map((project, i) => {
      const left = i % 2 === 0;
      const x = list.length > 4 ? (left ? 21 : 79) : left ? 24 : 76;
      const y = list.length > 4 ? (100 * (Math.floor(i / 2) + 0.5)) / rows : [22, 27, 75, 81][i];
      return {
        ...project,
        x,
        y,
        color: this.colors[project.category],
        label: project.slug === 'indiana-toxicity-watch' ? 'Toxicity Watch' : project.name,
      };
    });
  });
  readonly rows = computed(() => Math.ceil(this.nodes().length / 2));
  readonly detail = computed(() => projects.find((p) => p.slug === this.params().get('project')));
  closeProject(): void {
    if ((this.location.getState() as { homeDetail?: boolean })?.homeDetail) this.location.back();
    else
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { project: null },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
  }
  active: string | null = null;
  browse(value: string): void {
    this.active = null;
    this.pointer = null;
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { orbit: value === 'featured' ? null : value },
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
