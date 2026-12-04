import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { PortfolioModule } from './app/portfolio.module';
import { startHostedAnalytics } from './app/firebase.app.config';

platformBrowserDynamic()
  .bootstrapModule(PortfolioModule, {
    ngZoneEventCoalescing: true,
  })
  .then(() => startHostedAnalytics())
  .catch((err) => console.error(err));
