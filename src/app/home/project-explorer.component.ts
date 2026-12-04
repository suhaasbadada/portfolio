import {
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  ViewChild,
  afterNextRender,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProjectDialogTriggerDirective } from '../project-modal/project-dialog-trigger.directive';
import { Category, Project } from '../_models/Project';

type Point = { x: number; y: number };
type Camera = Point & { zoom: number };
const order: Category[] = ['Data & research', 'Applied AI', 'Developer tools', 'Web apps'];
const colors: Record<Category, string> = {
  'Applied AI': 'var(--accent)',
  'Developer tools': 'var(--primary)',
  'Data & research': 'var(--gold)',
  'Web apps': 'var(--primary)',
};

function layout(projects: Project[], overview: boolean) {
  const entries = overview
    ? order
        .map((category) => ({
          key: category,
          label: category,
          category,
          count: projects.filter((p) => p.category === category).length,
        }))
        .filter((g) => g.count)
    : projects.map((p) => ({ key: p.slug, label: p.name, category: p.category, count: 0 }));
  const nodes = entries.map((e, i) => {
    const side = i % 2 === 0 ? -1 : 1,
      rows = Math.ceil((entries.length - (i % 2)) / 2);
    const t =
      rows === 1 ? (entries.length === 1 ? -0.62 : side * 0.37) : (2 * Math.floor(i / 2)) / (rows - 1) - 1;
    const w = Math.max(84, Math.min(263, e.label.length * 8.7 + (overview ? 54 : 27)));
    const x = Math.max(w / 2 + 8, Math.min(648 - w / 2 - 8, 324 + side * (209 - 48 * t * t)));
    const y = 168 + t * (entries.length <= 4 ? 83 : 124) + (side === 1 ? 5 : -5);
    const vx = 324 + (x - 324) * 0.55 + side * t * 14,
      vy = 168 + (y - 168) * 0.7 - side * 8;
    // The gray cross-links and colored route meet at the same actual junction.
    const route = `M324 168 Q${324 + side * 39} ${168 + (y - 168) * 0.15}, ${vx} ${vy} T${x} ${y}`;
    return { ...e, x, y, w, vx, vy, route, color: colors[e.category] };
  });
  const around = [...nodes].sort(
    (a, b) => Math.atan2(a.vy - 168, a.vx - 324) - Math.atan2(b.vy - 168, b.vx - 324),
  );
  const mesh = around.length > 2 ? 'M' + around.map((n) => `${n.vx} ${n.vy}`).join(' L') + ' Z' : '';
  return { height: 336, width: 648, left: 0, nodes, mesh, overview };
}

@Component({
  selector: 'app-project-explorer',
  standalone: true,
  imports: [RouterLink, ProjectDialogTriggerDirective],
  templateUrl: './project-explorer.component.html',
  styleUrl: './project-explorer.component.css',
})
export class ProjectExplorerComponent implements OnChanges, OnDestroy {
  @Input({ required: true }) projects: Project[] = [];
  @Input() branch = 'all';
  @ViewChild('plot', { static: true }) plot!: ElementRef<SVGSVGElement>;
  graph = layout([], true);
  private readonly position = signal<Camera>({ x: 324, y: 80, zoom: 1 });
  get camera(): Camera {
    return this.position();
  }
  private target = this.camera;
  private frame = 0;
  private pointers = new Map<number, Point>();
  private origin: Point | null = null;
  private moved = false;
  private cleanup?: () => void;
  readonly maxZoom = 5;
  get viewBox(): string {
    const w = this.graph.width / this.camera.zoom,
      h = this.graph.height / this.camera.zoom;
    return `${this.camera.x - w / 2} ${this.camera.y - h / 2} ${w} ${h}`;
  }
  constructor() {
    afterNextRender(() => {
      const svg = this.plot.nativeElement;
      const wheel = (e: WheelEvent) => {
        e.preventDefault();
        const d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? svg.clientHeight : 1);
        this.zoomTo(
          this.target.zoom * Math.exp(-Math.max(-160, Math.min(160, d)) * 0.005),
          this.world(e.clientX, e.clientY),
        );
      };
      const guard = (e: MouseEvent) => {
        if (this.moved && e.detail !== 0) {
          e.preventDefault();
          e.stopImmediatePropagation();
        }
      };
      svg.addEventListener('wheel', wheel, { passive: false });
      svg.addEventListener('click', guard, true);
      this.cleanup = () => {
        svg.removeEventListener('wheel', wheel);
        svg.removeEventListener('click', guard, true);
      };
    });
  }
  ngOnChanges() {
    this.graph = layout(this.projects, this.branch === 'all');
    this.fit(false);
  }
  ngOnDestroy() {
    this.stop();
    this.cleanup?.();
  }
  private stop() {
    if (this.frame) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
  }
  private clamp(c: Camera): Camera {
    const { left, width, height } = this.graph,
      hw = width / (2 * c.zoom),
      hh = height / (2 * c.zoom);
    return {
      zoom: c.zoom,
      x: Math.max(left + hw, Math.min(left + width - hw, c.x)),
      y: Math.max(hh, Math.min(height - hh, c.y)),
    };
  }
  private move(c: Camera, smooth = false) {
    this.stop();
    this.target = this.clamp(c);
    if (!smooth || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.position.set(this.target);
      return;
    }
    const from = this.camera,
      to = this.target,
      start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 160),
        k = 1 - (1 - t) ** 3;
      this.position.set({
        x: from.x + (to.x - from.x) * k,
        y: from.y + (to.y - from.y) * k,
        zoom: from.zoom + (to.zoom - from.zoom) * k,
      });
      this.frame = t < 1 ? requestAnimationFrame(step) : 0;
    };
    this.frame = requestAnimationFrame(step);
  }
  fit(smooth = true) {
    this.move({ x: this.graph.left + this.graph.width / 2, y: this.graph.height / 2, zoom: 1 }, smooth);
  }
  zoomBy(factor: number) {
    this.zoomTo(this.target.zoom * factor, this.camera);
  }
  private zoomTo(value: number, anchor: Point, smooth = true) {
    const zoom = Math.max(1, Math.min(this.maxZoom, value)),
      ratio = this.camera.zoom / zoom;
    this.move(
      {
        zoom,
        x: anchor.x + (this.camera.x - anchor.x) * ratio,
        y: anchor.y + (this.camera.y - anchor.y) * ratio,
      },
      smooth,
    );
  }
  private world(x: number, y: number): Point {
    const matrix = this.plot.nativeElement.getScreenCTM();
    return matrix ? new DOMPoint(x, y).matrixTransform(matrix.inverse()) : this.camera;
  }
  pointerDown(e: PointerEvent) {
    if (e.button !== 0) return;
    const p = { x: e.clientX, y: e.clientY };
    if (!this.pointers.size) {
      this.origin = p;
      this.moved = false;
    } else this.moved = true;
    this.pointers.set(e.pointerId, p);
    this.stop();
    this.target = this.camera;
  }
  pointerMove(e: PointerEvent) {
    if (!this.pointers.has(e.pointerId)) return;
    const before = [...this.pointers.values()];
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const after = [...this.pointers.values()];
    if (!this.moved && this.origin && Math.hypot(e.clientX - this.origin.x, e.clientY - this.origin.y) < 4)
      return;
    this.moved = true;
    this.plot.nativeElement.setPointerCapture(e.pointerId);
    const center = (ps: Point[]) => ({
      x: (ps[0].x + (ps[1] ?? ps[0]).x) / 2,
      y: (ps[0].y + (ps[1] ?? ps[0]).y) / 2,
    });
    const a = center(before),
      b = center(after),
      old = this.world(a.x, a.y),
      next = this.world(b.x, b.y);
    const dist = (ps: Point[]) => Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
    const ratio = after.length > 1 ? dist(after) / Math.max(1, dist(before)) : 1,
      zoom = Math.min(this.maxZoom, Math.max(1, this.camera.zoom * ratio));
    this.move({
      zoom,
      x: old.x + ((this.camera.x - next.x) * this.camera.zoom) / zoom,
      y: old.y + ((this.camera.y - next.y) * this.camera.zoom) / zoom,
    });
  }
  pointerEnd(e: PointerEvent) {
    this.pointers.delete(e.pointerId);
    if (!this.pointers.size) this.origin = null;
  }
  reveal(x: number, y: number) {
    const c = this.camera;
    if (c.zoom === 1) return;
    if (
      Math.abs(x - c.x) + 114 > this.graph.width / (2 * c.zoom) ||
      Math.abs(y - c.y) + 17 > this.graph.height / (2 * c.zoom)
    )
      this.move({ ...c, x, y });
  }
  key(e: KeyboardEvent) {
    const c = this.camera,
      step = 65 / c.zoom;
    switch (e.key) {
      case '+':
      case '=':
        this.zoomBy(1.4);
        break;
      case '-':
        this.zoomBy(1 / 1.4);
        break;
      case 'Home':
        this.fit();
        break;
      case 'ArrowLeft':
        this.move({ ...c, x: c.x - step });
        break;
      case 'ArrowRight':
        this.move({ ...c, x: c.x + step });
        break;
      case 'ArrowUp':
        this.move({ ...c, y: c.y - step });
        break;
      case 'ArrowDown':
        this.move({ ...c, y: c.y + step });
        break;
      default:
        return;
    }
    e.preventDefault();
  }
}
