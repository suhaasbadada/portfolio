import { TestBed } from '@angular/core/testing';
import { Router, RouterModule, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { PortfolioComponent } from './portfolio.component';
import { ProjectModalComponent } from '../project-modal/project-modal.component';
import { ProjectTitleComponent } from '../project-title.component';

describe('Project map navigation', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PortfolioComponent, ProjectModalComponent],
      imports: [RouterModule, ProjectTitleComponent],
      providers: [provideRouter([{ path: 'portfolio', component: PortfolioComponent }])],
    }).compileComponents();
  });

  it('regroups the same projects and carries the selected group into project links', async () => {
    const harness = await RouterTestingHarness.create('/portfolio');
    const page = harness.routeNativeElement!;
    const nodes = () => Array.from(page.querySelectorAll<HTMLAnchorElement>('a[aria-haspopup="dialog"]'));
    const yearProjects = nodes()
      .map((a) => a.id)
      .sort();
    expect(yearProjects.length).toBe(19);
    expect(page.querySelector('summary')?.textContent).toContain('2026');
    expect(page.querySelector('details')?.querySelectorAll('li').length).toBe(5);
    const component = harness.routeDebugElement!.componentInstance as PortfolioComponent;
    await component.regroup('category');
    harness.detectChanges();
    expect(
      nodes()
        .map((a) => a.id)
        .sort(),
    ).toEqual(yearProjects);
    const handsfree = page.querySelector<HTMLAnchorElement>('#open-handsfree')!;
    expect(handsfree.closest('details')?.querySelector('summary')?.textContent).toContain('Applied AI');
    expect(new URL(handsfree.href).searchParams.get('group')).toBe('category');
    expect(TestBed.inject(Router).url).toContain('group=category');
  });

  it('opens a shared project in its filtered map, and closes back to that filter', async () => {
    const harness = await RouterTestingHarness.create(
      '/portfolio?group=category&category=Web%20apps&project=hoosier-prints',
    );
    const page = harness.routeNativeElement!;
    expect(page.querySelectorAll('details').length).toBe(1);
    expect(page.querySelector('summary')?.textContent).toContain('Web apps');
    expect(page.querySelector('dialog h2')?.textContent).toContain('Hoosier Prints');
    const titleLinks = Array.from(page.querySelectorAll<HTMLAnchorElement>('dialog h2 a'));
    expect(titleLinks.map((a) => a.href)).toEqual([
      'https://hoosier-prints.web.app/',
      'https://github.com/suhaasbadada/hoosier-print',
    ]);
    page.querySelector<HTMLButtonElement>('.close-btn')!.click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(page.querySelector('dialog')).toBeNull();
    await Promise.resolve(); // Focus is restored after Angular removes the dialog.
    expect(TestBed.inject(Router).url).toContain('category=Web%20apps');
    const opener = page.querySelector<HTMLAnchorElement>('#open-hoosier-prints')!;
    expect(document.activeElement).toBe(opener);
    const ring = getComputedStyle(opener);
    expect(parseFloat(ring.outlineWidth) + parseFloat(ring.outlineOffset)).toBeLessThanOrEqual(0);
  });
});
