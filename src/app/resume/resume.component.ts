import { Component, computed, inject } from '@angular/core';
import { Location } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { projects } from '../projects';
import { ProjectModalComponent } from '../project-modal/project-modal.component';
import { ProjectDialogTriggerDirective } from '../project-modal/project-dialog-trigger.directive';
@Component({
  selector: 'app-resume',
  standalone: true,
  imports: [RouterLink, ProjectModalComponent, ProjectDialogTriggerDirective],
  templateUrl: './resume.component.html',
  styleUrl: './resume.component.css',
})
export class ResumeComponent {
  readonly highlights = ['mintwakeword', 'handsfree', 'strike3', 'indiana-toxicity-watch'].map(slug => projects.find(p => p.slug === slug)!);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly params = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });
  readonly detail = computed(() => this.highlights.find(p => p.slug === this.params().get('project')));
  closeProject(): void {
    if ((this.location.getState() as { resumeDetail?: boolean })?.resumeDetail) this.location.back();
    else void this.router.navigate([], { relativeTo: this.route, queryParams: { project: null }, queryParamsHandling: 'merge', fragment: 'projects', replaceUrl: true });
  }
  readonly skills = [
    ['Languages', 'TypeScript, Python, Go, C#, C++, Java'],
    ['Application development', 'React, Angular, Next.js, ASP.NET, FastAPI, Flask, Gin'],
    [
      'Data & applied AI',
      'SQL, MongoDB, Firebase, LangChain, machine learning, Power BI, Azure ML Studio, SQL Server Management Studio',
    ],
    [
      'Developer tooling',
      'OpenCode and T3 Code: parallel tasks in isolated Git worktrees, followed by diff review, tests and CI.',
    ],
  ];
}
