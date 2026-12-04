import { DOCUMENT } from '@angular/common';
import { Component, DestroyRef, ElementRef, HostListener, ViewChild, afterNextRender, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ThemeService } from '../services/theme.service';
import { projects } from '../projects';

interface Command {
  title: string;
  kind: string;
  path?: string;
  slug?: string;
}
@Component({
  selector: 'app-nav',
  standalone: false,
  templateUrl: './nav.component.html',
  styleUrl: './nav.component.css',
})
export class NavComponent {
  readonly router = inject(Router);
  readonly theme = inject(ThemeService);
  private readonly doc = inject(DOCUMENT);
  readonly name = 'Suhaas Badada';
  readonly surnameStart = this.name.indexOf(' ') + 1;
  readonly visibleName = signal(this.name);
  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
      let timer: number | undefined;
      const restart = () => {
        window.clearTimeout(timer);
        this.visibleName.set(this.name);
        if (motion.matches || this.doc.hidden) return;
        let count = this.name.length, direction = -1;
        const step = () => {
          count += direction;
          this.visibleName.set(this.name.slice(0, count));
          if (count === 0) direction = 1;
          if (count === this.name.length) direction = -1;
          const delay = !count ? 350 : count === this.name.length ? 2400 : direction > 0 ? 110 : 65;
          timer = window.setTimeout(step, delay);
        };
        timer = window.setTimeout(step, 950);
      };
      restart();
      motion.addEventListener('change', restart);
      this.doc.addEventListener('visibilitychange', restart);
      destroy.onDestroy(() => {
        window.clearTimeout(timer);
        motion.removeEventListener('change', restart);
        this.doc.removeEventListener('visibilitychange', restart);
      });
    });
  }
  @ViewChild('palette') palette!: ElementRef<HTMLDialogElement>;
  @ViewChild('search') input!: ElementRef<HTMLInputElement>;
  readonly pages = [
    { title: 'Home', path: '/home' },
    { title: 'Projects', path: '/portfolio' },
    { title: 'Résumé', path: '/resume' },
    { title: 'Contact', path: '/contact' },
  ];
  private readonly commands: Command[] = [
    ...this.pages.map((p) => ({ ...p, kind: 'Page' })),
    { title: 'Switch theme', kind: 'Action' },
    ...projects.map((p) => ({ title: p.name, kind: 'Project', path: '/portfolio', slug: p.slug })),
  ];
  results = this.commands;
  index = 0;
  previous: HTMLElement | null = null;
  get rootActive(): boolean {
    return this.router.url.split(/[?#]/)[0] === '/';
  }
  @HostListener('document:keydown', ['$event']) shortcut(e: KeyboardEvent): void {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (this.palette.nativeElement.open) this.close();
      else if (!this.doc.querySelector('dialog[open]')) this.open();
    }
  }
  open(): void {
    this.previous = this.doc.activeElement as HTMLElement;
    this.filter('');
    this.input.nativeElement.value = '';
    this.palette.nativeElement.showModal();
    this.input.nativeElement.focus();
  }
  close(): void {
    this.palette.nativeElement.close();
    this.previous?.focus({ preventScroll: true });
  }
  filter(q: string): void {
    this.results = this.commands.filter((c) =>
      `${c.title} ${c.kind} ${c.path ?? ''}`.toLowerCase().includes(q.trim().toLowerCase()),
    );
    this.index = 0;
    this.doc.getElementById('command-list')?.scrollTo(0, 0);
  }
  key(e: KeyboardEvent): void {
    if (!this.results.length) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      this.run(this.results[this.index]);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      this.index =
        (this.index + (e.key === 'ArrowDown' ? 1 : -1) + this.results.length) % this.results.length;
      this.doc.getElementById(`cmd-${this.index}`)?.scrollIntoView({ block: 'nearest' });
    }
  }
  run(c: Command): void {
    this.close();
    if (c.path)
      void this.router.navigate([c.path], { queryParams: c.slug ? { project: c.slug } : undefined });
    else this.theme.toggle();
  }
}
