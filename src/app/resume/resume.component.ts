import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-resume',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './resume.component.html',
  styleUrl: './resume.component.css',
})
export class ResumeComponent {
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
