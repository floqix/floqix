# InDevelopmentTab

Settings' In development tab, for the people building Floqix: the features merged before they're finished, each with a switch, every one off until it's turned on. Only a copy run with `npm run dev` or `npm run canary`, whose page comes from Vite's dev server, shows it, or any copy started with `--in-development`. In any other, such as an installed copy, every feature in development stays off (see `FeaturesInDevelopment` in `src/services/features-in-development/`).

- The user picked this in two design reviews: the look, a card with a switch for each, over a card for each feature with a picture, one switch over them all, and a tab hidden until the version is clicked seven times; and who gets it, only a developer's copy, over a switch in every copy's Updates tab and the seven clicks, as Zed, Element and GitHub Desktop keep their unfinished features to development builds.
- As the user asked, these are features still being built, not experiments for people to try, so the tab is called In development. It says they're in early development and may not fully work yet, with no link to report a problem.
- A copy started with `npm start` runs the page as it's built, as the e2e tests do, so it doesn't show the tab, and the e2e tests' screenshots of Settings never do.
- While nothing is in development, the card says so. A feature goes behind the tab when it's added to `FeaturesInDevelopment.ALL`, and what draws it asks `isOn` first.
- In development now, as the user asked: Containers, which turns on Add a container, on New project's first step (see `src/components/sidebar/components/projects-section/components/new-project-dialog/CLAUDE.md`), and Tasks, which shows the sidebar's Tasks row, which opens the Tasks page (see `src/components/tasks-page/CLAUDE.md`).
