# InDevelopmentTab

Settings' In development tab: the features merged before they're finished, each with a switch, every one off until it's turned on (see `FeaturesInDevelopment` in `src/services/features-in-development/`).

- The user picked its look in a design review: a card with a switch for each, over a card for each feature with an image, one switch over them all, and a tab hidden until the version is clicked seven times.
- As the user asked, everyone has the tab, in every copy of the app, an installed one included. They had first picked, in a second review, to show it only in a developer's copy, run with `npm run dev` or `npm run canary`, and changed that once they looked for it in a copy started with `npm start` and it wasn't there.
- As the user asked, these are features still being built, not experiments for people to try, so the tab is called In development. It says they're in early development and may not fully work yet, with no link to report a problem.
- While nothing is in development, the card says so. A feature goes behind the tab when it's added to `FeaturesInDevelopment.ALL`, and what draws it asks `isOn` first.
- In development now, as the user asked: Containers and hosts, one switch for both, which turns on Add a container or host, on New project's first step (see `src/components/sidebar/components/projects-section/components/new-project-dialog/CLAUDE.md`), and shows the sidebar's Hosts row, which opens the Hosts page (see `src/components/hosts-page/CLAUDE.md`); and Projects page, which shows the sidebar's All projects row, which opens it (see `src/components/projects-page/CLAUDE.md`).

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `projects-page-on.png`: the features in development, Projects page turned on and Containers and hosts off.
