import { Component } from '@angular/core';

@Component({
  selector: 'app-social-links',
  standalone: true,
  template: `@for (profile of profiles; track profile.name) {
    <a [href]="profile.url" [title]="profile.name"
      ><img [src]="profile.icon" [alt]="profile.name" width="23" height="23"
    /></a>
  }`,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    a {
      display: grid;
      place-items: center;
      width: 44px;
      height: 44px;
      border-radius: 7px;
    }
    a:hover,
    a:focus-visible {
      background: var(--raised);
    }
    img {
      object-fit: contain;
    }
    :host-context([data-theme='light']) img[alt='GitHub'] {
      filter: invert(1);
    }
  `,
})
export class SocialLinksComponent {
  readonly profiles = [
    { name: 'GitHub', icon: 'assets/brand/github.webp', url: 'https://github.com/suhaasbadada' },
    { name: 'LinkedIn', icon: 'assets/brand/linkedin.webp', url: 'https://www.linkedin.com/in/suhaasbadada' },
    { name: 'Instagram', icon: 'assets/brand/instagram.webp', url: 'https://www.instagram.com/suhaasbadada' },
  ];
}
