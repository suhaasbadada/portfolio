import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { categories, selectedWork, projects } from '../projects';

@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  readonly work = selectedWork;
  readonly mint = projects.find((p) => p.slug === 'mintwakeword')!;
  readonly handsFree = projects.find((p) => p.slug === 'handsfree')!;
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
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });
  readonly branch = computed(() => {
    const v = this.params().get('orbit');
    return v &&
      (v === 'featured' || this.years.some((y) => String(y) === v) || categories.some((c) => c === v))
      ? v
      : 'all';
  });
  readonly matches = computed(() => {
    const branch = this.branch();
    if (branch === 'all') return projects;
    return projects.filter((p) =>
      branch === 'featured'
        ? this.featured.includes(p.slug)
        : branch === String(p.year) || branch === p.category,
    );
  });
  readonly detail = computed(() => projects.find((p) => p.slug === this.params().get('project')));
  closeProject(): void {
    if ((this.location.getState() as { homeDetail?: boolean })?.homeDetail) this.location.back();
    else
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { project: null, page: null },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
  }
  async browse(value: string, graph: HTMLElement): Promise<void> {
    if (
      await this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { orbit: value === 'all' ? null : value, page: null },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      })
    )
      graph.focus({ preventScroll: true });
  }
}
