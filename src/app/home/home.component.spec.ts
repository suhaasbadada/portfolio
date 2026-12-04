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
    expect(home.querySelectorAll('.node').length).toBe(18);
    const router = TestBed.inject(Router);
    router.setUpLocationChangeListener();
    const nextNavigation = () =>
      firstValueFrom(router.events.pipe(filter((e) => e instanceof NavigationEnd)));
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
    expect(router.url).toBe('/?orbit=all');
    expect(home.querySelector('dialog')).toBeNull();
    expect(home.querySelectorAll('.node').length).toBe(18);
  });
});
