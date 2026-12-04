import { Location } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { categories, projects } from '../projects';

@Component({
  selector: 'app-portfolio',
  standalone: false,
  templateUrl: './portfolio.component.html',
  styleUrl: './portfolio.component.css',
})
export class PortfolioComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });
  readonly filters = ['All', ...categories];
  readonly total = projects.length;
  readonly category = computed(() => this.filters.find((f) => f === this.params().get('category')) ?? 'All');
  readonly list = computed(() =>
    projects.filter((p) => this.category() === 'All' || p.category === this.category()),
  );
  readonly detail = computed(() => projects.find((p) => p.slug === this.params().get('project')));
  close(): void {
    if ((this.location.getState() as { archiveDetail?: boolean })?.archiveDetail) this.location.back();
    else
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { project: null },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
  }
}
