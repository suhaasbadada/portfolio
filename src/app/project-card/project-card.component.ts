import { Component, Input } from '@angular/core';
import { Project } from '../_models/Project';
import { linkLabel } from '../projects';
@Component({
  selector: 'app-project-card',
  standalone: false,
  templateUrl: './project-card.component.html',
  styleUrl: './project-card.component.css',
})
export class ProjectCardComponent {
  @Input({ required: true }) project!: Project;
  @Input({ required: true }) number!: number;
  readonly linkLabel = linkLabel;
}
