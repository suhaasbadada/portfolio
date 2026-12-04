import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { PortfolioComponent } from './portfolio/portfolio.component';
import { ResumeComponent } from './resume/resume.component';
import { ContactComponent } from './contact/contact.component';

const routes: Routes = [
  { path: '', pathMatch: 'full', component: HomeComponent, title: 'Suhaas Rao Badada — Software Engineer' },
  { path: 'home', component: HomeComponent, title: 'Suhaas Rao Badada — Software Engineer' },
  { path: 'portfolio', component: PortfolioComponent, title: 'Project archive — Suhaas Rao Badada' },
  { path: 'resume', component: ResumeComponent, title: 'Résumé — Suhaas Rao Badada' },
  { path: 'contact', component: ContactComponent, title: 'Contact — Suhaas Rao Badada' },
  { path: '**', redirectTo: 'home' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { anchorScrolling: 'enabled' })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
