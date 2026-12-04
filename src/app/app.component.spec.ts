import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app.component';
import { NavComponent } from './nav/nav.component';
import { RouterModule } from '@angular/router';
import { SocialLinksComponent } from './social-links.component';

describe('Navigation', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterModule, SocialLinksComponent],
      declarations: [AppComponent, NavComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });
  it('keeps navigation available outside the palette and restores focus when dismissed', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelectorAll('nav a').length).toBe(4);
    const trigger = root.querySelector<HTMLButtonElement>('[aria-label="Open command palette"]')!;
    trigger.focus();
    trigger.click();
    fixture.detectChanges();
    expect(root.querySelector('dialog')?.open).toBeTrue();
    expect(document.activeElement?.id).toBe('command-search');
    root.querySelector<HTMLButtonElement>('[aria-label="Close command palette"]')!.click();
    expect(root.querySelector('dialog')?.open).toBeFalse();
    expect(document.activeElement).toBe(trigger);
  });
});
