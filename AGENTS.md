# Working on the portfolio

Start with the [README](README.md) for local setup, test commands, build output, and Firebase Hosting. At the start of a session, run `git status --short --branch` and check the current diff before editing. Use the current source for content and Git history for recent decisions.

## How the site fits together

- [`main.ts`](src/main.ts) boots [`PortfolioModule`](src/app/portfolio.module.ts). The app mixes module-declared and standalone components; follow the pattern of the feature you are changing. [`app-routing.module.ts`](src/app/app-routing.module.ts) defines the public routes. The navigation label **Projects** points to `/portfolio`.
- [`app.component.html`](src/app/app.component.html) wraps the routed page with the canvas, sticky header, and footer. [`nav/`](src/app/nav/) owns navigation, the typed name, theme control, and command palette. Shared colors and dialog surfaces live in [`styles.css`](src/styles.css); feature layout lives beside each component.
- The [server route configuration](src/app/app.routes.server.ts) prerenders the pages at build time. Code that needs the real DOM, canvas, or `window` must run in the browser; see the [background mesh initialization](src/app/app.component.ts). A successful development-server run alone does not verify prerendering.

## Common changes

**Add or feature a project.** Edit the [`projects` catalog](src/app/projects.ts) using the [Project model](src/app/_models/Project.ts). Use a stable slug, keep display casing such as `mintWakeWord`, and put public media under [`public/assets/`](public/assets/). The archive reads the catalog. Featuring a project is a separate editorial choice: `selectedWork` in the catalog, the [home feature selections](src/app/home/home.component.ts) and [home template](src/app/home/home.component.html), and the [résumé highlights](src/app/resume/resume.component.ts) control different placements.

**Change project navigation.** The route owns the open project via `?project=<slug>`; the [shared dialog](src/app/project-modal/) renders it. A detail link from Home or Résumé opens on that same page. The [archive](src/app/portfolio/portfolio.component.ts) also stores grouping and category filters in the URL. Preserve those parameters when opening a dialog. Closing from an in-page link should return to the opener; closing a directly loaded URL should dismiss the dialog without sending the visitor away. External demo and source links open in a new tab.

**Update the résumé.** The [HTML résumé](src/app/resume/resume.component.html) and [downloadable PDF](public/assets/Suhaas_Badada_Resume.pdf) are separate artifacts. For experience updates, compare employer, title, and dates in both. Replace the PDF at its existing path so published links keep working. A document uploaded to LinkedIn is a separate copy.

## Before handoff

- For app changes, use the [test and production build commands](README.md#verify-and-release). Contact tests stub delivery; submitting the real form sends a message even from localhost.
- For dialog or routing changes, try an in-page open and close, direct-load `/resume?project=handsfree`, and open a project from a filtered archive. Check Escape, focus restoration, and outbound links.
- For UI changes, check a narrow phone viewport and desktop, both themes, and keyboard focus. Light-mode dialogs have opaque reading surfaces; decorative animation respects reduced motion. On the résumé, scroll far enough to check the section navigation against the sticky header.
- Keep these guides current when routes, commands, or release steps change. In a handoff, distinguish local verification, a merge to `main`, and a Firebase release; they are separate events.
