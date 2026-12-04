import { Component, Input } from '@angular/core';
import { Project } from './_models/Project';

@Component({
  selector: 'app-project-title',
  standalone: true,
  template: `@if (repo === project.url) {
      <a class="name" [href]="project.url" target="_blank" rel="noopener noreferrer" [attr.aria-label]="project.name + ' on GitHub'"
        >{{ project.name }} <img src="assets/brand/github.webp" alt="" width="20" height="20"
      /></a>
    } @else {
      <a class="name" [href]="project.url" target="_blank" rel="noopener noreferrer">{{ project.name }}</a>
      @if (repo) {
        <a
          class="repo"
          [href]="repo"
          target="_blank"
          rel="noopener noreferrer"
          [attr.aria-label]="project.name + ' on GitHub'"
          title="GitHub repository"
          ><img src="assets/brand/github.webp" alt="" width="20" height="20"
        /></a>
      }
    }`,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      max-width: 100%;
    }
    .name {
      min-width: 0;
      color: inherit;
      text-decoration: underline;
      text-decoration-thickness: 1px;
      text-underline-offset: 0.14em;
      text-decoration-color: var(--soft);
      overflow-wrap: anywhere;
    }
    .name:hover {
      color: var(--primary);
    }
    .repo {
      display: grid;
      place-items: center;
      flex: none;
      width: 34px;
      height: 34px;
      border-radius: 5px;
    }
    .repo:hover {
      background: var(--raised);
    }
    .name img {
      display: inline-block;
      vertical-align: middle;
    }
    :host-context([data-theme='light']) img {
      filter: invert(1);
    }
  `,
})
export class ProjectTitleComponent {
  @Input({ required: true }) project!: Project;
  get repo(): string | undefined {
    return (
      this.project.source ??
      (this.project.url.startsWith('https://github.com/') ? this.project.url : undefined)
    );
  }
}
