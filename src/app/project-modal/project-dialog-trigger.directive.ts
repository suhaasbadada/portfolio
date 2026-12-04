import { Directive, ElementRef, Injectable, inject } from '@angular/core';

type ProjectLink = HTMLAnchorElement | SVGAElement;

@Injectable({ providedIn: 'root' })
export class ProjectDialogOrigin {
  private link?: { element: ProjectLink; keyboard: boolean };

  remember(element: ProjectLink, event: MouseEvent): void {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (element.getAttribute('aria-haspopup') !== 'dialog') return;
    this.link = { element, keyboard: event.detail === 0 };
  }

  take(slug: string) {
    const link = this.link;
    this.link = undefined;
    const href = link?.element.getAttribute('href');
    if (!link?.element.isConnected || !href) return;
    const project = new URL(href, link.element.baseURI).searchParams.get('project');
    return project === slug ? link : undefined;
  }
}

@Directive({
  selector: 'a[projectDialogTrigger]',
  standalone: true,
  host: { '(click)': 'origin.remember(element.nativeElement, $event)' },
})
export class ProjectDialogTriggerDirective {
  readonly element = inject<ElementRef<ProjectLink>>(ElementRef);
  readonly origin = inject(ProjectDialogOrigin);
}
