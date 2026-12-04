# Suhaas Badada’s portfolio

[Live site](https://suhaasbadada.web.app/) · [Projects](https://suhaasbadada.web.app/portfolio/) · [Résumé](https://suhaasbadada.web.app/resume/)

An Angular 19 portfolio with an interactive project map, searchable command palette (`⌘/Ctrl K`), and shareable project dialogs. Angular prerenders the routes; Firebase Hosting serves the generated site.

**New contributor or coding agent?** Start with [AGENTS.md](AGENTS.md) for the route map, project-dialog behavior, and checks to run for the area you change.

## Run locally

Use Node.js 22 LTS and npm. From the repository root:

```sh
npm ci
npm start
```

Open <http://localhost:4200>. No Firebase login is needed for local development. The contact form sends to Formspree, including from a local build; use the mocked form tests to check submission behavior.

## Where to make changes

| Task | Location |
| --- | --- |
| Add or edit a project | [`src/app/projects.ts`](src/app/projects.ts) contains slugs, links, descriptions, tags, and gallery paths. Keep existing slugs stable: `?project=handsfree`, for example, is a shareable link. |
| Change the homepage or project archive | [`home/`](src/app/home/) owns the landing page and explorer; [`portfolio/`](src/app/portfolio/) owns the archive. Both use the [project dialog](src/app/project-modal/). |
| Update the résumé | Edit [`resume.component.html`](src/app/resume/resume.component.html) for the web page and replace [`Suhaas_Badada_Resume.pdf`](public/assets/Suhaas_Badada_Resume.pdf) for the download. These are maintained separately. |
| Edit navigation, routes, or theme | [`nav/`](src/app/nav/), [`app-routing.module.ts`](src/app/app-routing.module.ts), and [`src/styles.css`](src/styles.css). |
| Update images or fonts | [`public/assets/`](public/assets/) is copied into the build. Use `assets/previews/` for lightweight card images. |

## Verify and release

```sh
npm test -- --watch=false --browsers=ChromeHeadless
npm run build
```

Tests use Jasmine and Karma. Install Chrome or set `CHROME_BIN` to a compatible Chromium executable. The production build writes prerendered HTML and static assets to `dist/suhaas-portfolio/browser/`.

To release a verified build, use an authenticated Firebase CLI from the repository root:

```sh
firebase deploy --only hosting --project suhaasbadada
```

[`firebase.json`](firebase.json) configures the publish directory and client-side routing fallback. [Analytics initialization](src/app/firebase.app.config.ts) runs only on the production Firebase hostnames, loads the site's public configuration from `/__/firebase/init.json`, and skips unsupported browsers. To confirm event ingestion, check Realtime in the linked Analytics property while visiting the deployed site with analytics requests allowed.
