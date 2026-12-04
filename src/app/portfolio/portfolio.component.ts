import { Location } from '@angular/common';
import { Component, ElementRef, Injector, afterNextRender, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { categories, projects } from '../projects';
import { GraphMotion } from '../services/graph-motion.service';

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
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly motion = inject(GraphMotion);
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
  readonly grouping = computed(() => (this.params().get('group') === 'category' ? 'category' : 'year'));
  readonly groups = computed(() => {
    const list = this.list();
    const byYear = this.grouping() === 'year';
    const labels = byYear
      ? Array.from(new Set(list.map((p) => p.year)))
          .sort((a, b) => b - a)
          .map(String)
      : categories;
    return labels
      .map((label) => ({
        label,
        items: list.filter((p) => (byYear ? String(p.year) : p.category) === label),
      }))
      .filter((g) => g.items.length);
  });

  filter(value: string): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { category: value === 'All' ? null : value },
      queryParamsHandling: 'merge',
    });
  }

  async regroup(mode: 'year' | 'category'): Promise<void> {
    if (mode === this.grouping()) return;
    const win = this.host.nativeElement.ownerDocument.defaultView;
    const animate =
      !!win && !this.motion.paused() && !win.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const visible = () =>
      Array.from(this.host.nativeElement.querySelectorAll<HTMLElement>('.project-node'))
        .map((el) => ({ el, rect: el.getBoundingClientRect() }))
        .filter(({ rect }) => rect.height && rect.bottom > 0 && rect.top < (win?.innerHeight ?? 0));
    const before = new Map(animate ? visible().map(({ el, rect }) => [el.id, rect] as const) : []);
    const navigated = await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { group: mode === 'year' ? null : mode },
      queryParamsHandling: 'merge',
    });
    if (!navigated || !before.size || !this.host.nativeElement.isConnected) return;
    afterNextRender(
      () => {
        for (const { el, rect } of visible()) {
          const from = before.get(el.id);
          if (from)
            el.animate(
              [
                { transform: `translate(${from.left - rect.left}px,${from.top - rect.top}px)` },
                { transform: 'none' },
              ],
              { duration: 260, easing: 'ease-out' },
            );
        }
      },
      { injector: this.injector },
    );
  }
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
