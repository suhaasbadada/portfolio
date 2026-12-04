import { provideLocationMocks } from '@angular/common/testing';
import { TestBed } from '@angular/core/testing';
import { NavigationEnd, Router, RouterModule, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { filter, firstValueFrom } from 'rxjs';
import { ProjectModalComponent } from '../project-modal/project-modal.component';
import { HomeComponent } from './home.component';

describe('Homepage project graph', () => {
  it('opens a node over the current homepage and restores its graph on close', async () => {
    await TestBed.configureTestingModule({
      imports: [RouterModule],
      declarations: [HomeComponent, ProjectModalComponent],
      providers: [provideRouter([{ path: '', component: HomeComponent }]), provideLocationMocks()],
    }).compileComponents();
    const harness = await RouterTestingHarness.create('/?orbit=all');
    const home = harness.routeNativeElement!;
    const height = () => home.querySelector('.graph')!.getBoundingClientRect().height;
    const startingHeight = height();
    expect(startingHeight).toBeGreaterThan(0);
    const router = TestBed.inject(Router);
    router.setUpLocationChangeListener();
    const nextNavigation = () =>
      firstValueFrom(router.events.pipe(filter((e) => e instanceof NavigationEnd)));
    const seen = new Set<string>();
    for (let i = 0; i < 5; i++) {
      const nodes = home.querySelectorAll<HTMLAnchorElement>('.node');
      expect(nodes.length).toBeLessThanOrEqual(4);
      nodes.forEach((node) => seen.add(node.id));
      expect(height()).toBe(startingHeight);
      if (i < 4) {
        const move = nextNavigation();
        home.querySelector<HTMLButtonElement>('[aria-label="Next projects"]')!.click();
        await move;
        harness.detectChanges();
      }
    }
    expect(seen.size).toBe(19);
    const open = nextNavigation();
    home.querySelector<HTMLAnchorElement>('#open-shop-management-system')!.click();
    await open;
    harness.detectChanges();
    expect(router.parseUrl(router.url).root.children['primary']?.segments.length ?? 0).toBe(0);
    expect(home.querySelector('dialog h2')?.textContent).toContain('Shop Management System');
    expect(harness.routeNativeElement).toBe(home);
    const close = nextNavigation();
    home.querySelector<HTMLButtonElement>('dialog .close-btn')!.click();
    await close;
    harness.detectChanges();
    expect(router.url).toBe('/?orbit=all&page=5');
    expect(home.querySelector('dialog')).toBeNull();
    expect(home.querySelector('#open-shop-management-system')).not.toBeNull();
    const change = nextNavigation();
    const select = home.querySelector<HTMLSelectElement>('#orbit-view')!;
    select.focus();
    select.value = '2024';
    select.dispatchEvent(new Event('change'));
    await change;
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(home.querySelectorAll('.node').length).toBe(1);
    expect(document.activeElement).toBe(home.querySelector('.network'));
    expect(height()).toBe(startingHeight);
  });
});
