import { Component } from '@angular/core';
import { selectedWork, projects } from '../projects';
@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  readonly work = selectedWork;
  readonly count = projects.length;
}
