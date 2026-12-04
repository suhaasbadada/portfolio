import { NgModule } from '@angular/core';
import { BrowserModule, provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { ReactiveFormsModule } from '@angular/forms';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { NavComponent } from './nav/nav.component';
import { HomeComponent } from './home/home.component';
import { ProjectExplorerComponent } from './home/project-explorer.component';
import { PortfolioComponent } from './portfolio/portfolio.component';
import { ProjectModalComponent } from './project-modal/project-modal.component';
import { ProjectDialogTriggerDirective } from './project-modal/project-dialog-trigger.directive';
import { ProjectTitleComponent } from './project-title.component';
import { ContactComponent } from './contact/contact.component';
import { SocialLinksComponent } from './social-links.component';

@NgModule({
  declarations: [
    AppComponent,
    NavComponent,
    HomeComponent,
    PortfolioComponent,
    ContactComponent,
  ],
  imports: [
    ProjectModalComponent,
    ProjectDialogTriggerDirective,
    ProjectTitleComponent,
    BrowserModule,
    AppRoutingModule,
    ReactiveFormsModule,
    SocialLinksComponent,
    ProjectExplorerComponent,
  ],
  providers: [provideClientHydration(withEventReplay())],
  bootstrap: [AppComponent],
})
export class PortfolioModule {}
