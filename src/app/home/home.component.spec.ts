import { provideLocationMocks } from '@angular/common/testing';
import { TestBed } from '@angular/core/testing';
import { NavigationEnd, Router, RouterModule, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { filter, firstValueFrom } from 'rxjs';
import { ProjectModalComponent } from '../project-modal/project-modal.component';
import { HomeComponent } from './home.component';
import { ProjectExplorerComponent } from './project-explorer.component';
import { ProjectTitleComponent } from '../project-title.component';

describe('Homepage project graph', () => {
  it('opens a node over the current homepage and restores its graph on close', async () => {
    await TestBed.configureTestingModule({
      imports: [RouterModule, ProjectExplorerComponent, ProjectTitleComponent, ProjectModalComponent],
      declarations: [HomeComponent],
      providers: [provideRouter([{ path: '', component: HomeComponent }]), provideLocationMocks()],
    }).compileComponents();
    const harness = await RouterTestingHarness.create('/');
    const home = harness.routeNativeElement!;
    const height = () => home.querySelector('.graph')!.getBoundingClientRect().height;
    const startingHeight = height();
    expect(startingHeight).toBeGreaterThan(0);
    const router = TestBed.inject(Router);
    router.setUpLocationChangeListener();
    const nextNavigation = () =>
      firstValueFrom(router.events.pipe(filter((e) => e instanceof NavigationEnd)));
    const branchLink = home.querySelector('a[aria-label="Explore Web apps, 5 projects"]')!;
    expect(home.querySelectorAll('.node').length).toBe(4);
    expect(home.querySelector('[aria-label="Next projects"]')).toBeNull();
    const plot = home.querySelector<SVGSVGElement>('.network')!;
    const initial = plot.viewBox.baseVal.width;
    const settle = async () => {
      await new Promise<void>((resolve) => {
        const frame = () => {
          harness.detectChanges();
          if (performance.now() - start >= 200) resolve();
          else requestAnimationFrame(frame);
        };
        const start = performance.now();
        frame();
      });
    };
    home.querySelector<HTMLButtonElement>('[aria-label="Zoom in"]')!.click();
    await settle();
    expect(plot.viewBox.baseVal.width).toBeLessThan(initial);
    const x = plot.viewBox.baseVal.x;
    plot.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    harness.detectChanges();
    expect(plot.viewBox.baseVal.x).toBeGreaterThan(x);
    home.querySelector<HTMLButtonElement>('[aria-label="Fit all visible projects"]')!.click();
    await settle();
    expect(plot.viewBox.baseVal.width).toBe(initial);
    expect(height()).toBe(startingHeight);
    const expand = nextNavigation();
    branchLink.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await expand;
    harness.detectChanges();
    expect(home.querySelectorAll('.node').length).toBe(5);
    const open = nextNavigation();
    const opener = home.querySelector<SVGAElement>('#open-shop-management-system')!;
    opener.dispatchEvent(new MouseEvent('click', { detail: 1, bubbles: true, cancelable: true }));
    await open;
    harness.detectChanges();
    expect(router.parseUrl(router.url).root.children['primary']?.segments.length ?? 0).toBe(0);
    expect(home.querySelector('dialog h2')?.textContent).toContain('Shop Management System');
    expect(harness.routeNativeElement).toBe(home);
    const close = nextNavigation();
    home.querySelector<HTMLButtonElement>('dialog .close-btn')!.click();
    await close;
    harness.detectChanges();
    expect(router.parseUrl(router.url).queryParams['orbit']).toBe('Web apps');
    expect(home.querySelector('dialog')).toBeNull();
    await Promise.resolve(); // Focus returns after Angular removes the dialog.
    expect(document.activeElement).toBe(opener);
    expect(getComputedStyle(opener.querySelector('rect')!).strokeWidth).toBe('1.3px');
    const change = nextNavigation();
    const select = home.querySelector<HTMLSelectElement>('#orbit-view')!;
    select.focus();
    expect(opener.hasAttribute('data-project-return')).toBeFalse();
    select.value = '2024';
    select.dispatchEvent(new Event('change'));
    await change;
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(home.querySelectorAll('.node').length).toBe(1);
    expect(document.activeElement).toBe(home.querySelector('.viewport'));
    expect(height()).toBe(startingHeight);
  });
});
