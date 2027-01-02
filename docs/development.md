# Working on Floqix

How to run, change, and test Floqix from its source. The [README](../README.md) says what it is, and the [docs](../app/doc/pages/index.md) what each part of it does.

## Run it

You need [Node.js](https://nodejs.org/) 22.18 or later, and [Claude Code](https://code.claude.com/docs/en/setup), signed in, to have it answer.

```sh
git clone https://github.com/floqix/floqix.git
cd floqix/app/ui
npm install
npm start
```

`npm start` builds the app and opens it, with the projects and chats of the Floqix you've installed, if you have one. Close that one first: nothing stops the two from running at once, and each then saves over the other's changes. To keep them apart, use `npm run canary`.

To try the app without calling a model, start it with a mock claude: `npm start -- --mock-claude`.

## The app's commands

They run in [`app/ui/`](../app/ui/).

| Command | What it does |
| --- | --- |
| `npm run install-packages` | Installs the packages, as `npm install` does. Run it when `npm start` fails after a pull, which may have added one. |
| `npm run dev` | Runs the app and shows each change to its page as you save it. |
| `npm run canary` | Does the same with a separate copy of the app, which has its own projects, chats, and settings. |
| `npm test` | Runs the unit tests, on Node's own test runner. |
| `npm run typecheck` | Checks the types. |
| `npm run build` | Checks the text styles, the colours, and the types, then builds the app into `dist/`. |
| `npm run installers` | Builds installers for the system you're on, in `release/`. |

## The end-to-end tests

[![e2e coverage on Windows](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Ffloqix%2Ffloqix%2Fbadges%2Fe2e-coverage-windows.json)](https://github.com/floqix/floqix/actions/workflows/e2e.yml?query=branch%3Amain)
[![e2e coverage on macOS](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Ffloqix%2Ffloqix%2Fbadges%2Fe2e-coverage-macos.json)](https://github.com/floqix/floqix/actions/workflows/e2e.yml?query=branch%3Amain)
[![e2e coverage on Linux](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Ffloqix%2Ffloqix%2Fbadges%2Fe2e-coverage-linux.json)](https://github.com/floqix/floqix/actions/workflows/e2e.yml?query=branch%3Amain)

The tests in [`e2e/`](../e2e/) start the app that `npm run build` made and use it as a person would, with a mock claude that calls no model. They compare the screens they reach with reference screenshots for each system.

```sh
cd e2e
npm install
npm test
```

GitHub runs them on Windows and Linux for each pull request that changes the app, the host server, or the tests, and on macOS once a day and when a screenshot changes. `npm run coverage` also reports how much of the app's code they ran, which the badges above show from the daily run.

Those in [`e2e/remote-hosts/`](../e2e/remote-hosts/) set up real containers and SSH hosts with the app, and make what can go wrong at each step go wrong, such as another program on the port or a firewall in the way. They change the machine they run on, so they run only on GitHub.

## The host server

[`app/host/`](../app/host/) has the program that runs Claude Code wherever a session runs: on your local machine, in a container, and on an SSH host. Its commands run there, after an `npm install` of its own.

| Command | What it does |
| --- | --- |
| `npm test` | Runs its unit tests. |
| `npm run build` | Builds the container's image. |
| `npm run check` | Builds the image and checks a container from end to end. |
| `npm run check:ssh-host` | Checks setting an SSH host up. |

The toolbox runs all of these but the last in a Linux container, the same way on every machine that has Docker. From the repository's root:

```sh
docker compose -f app/host/toolbox/compose.yaml run --rm toolbox test
```

## The documentation

[`app/doc/`](../app/doc/) has the docs: their pages in Markdown, their pictures, and the program that makes a website of them. Its commands run there, after an `npm install` of its own.

| Command | What it does |
| --- | --- |
| `npm start` | Shows the pages as the website will, at `http://localhost:4000/docs/`. After a change, reload the page. |
| `npm test` | Runs the unit tests, and checks every link on every page. |
| `npm run typecheck` | Checks the types. |
| `npm run pictures` | Takes the pictures of the app again, from what `npm run build` made in `app/ui/`. |

GitHub builds the pages for each pull request that changes them, and publishes them with the website at each release.

## What's in the repository

| Folder | What it has |
| --- | --- |
| [`app/ui/`](../app/ui/) | The desktop app, in Electron, React, and TypeScript |
| [`app/host/`](../app/host/) | The host server, and what installs it in a container or on an SSH host |
| [`app/doc/`](../app/doc/) | The documentation, with its pictures and the program that builds its pages |
| [`e2e/`](../e2e/) | The end-to-end tests |
| [`site/`](../site/) | The website, [floqix.com](https://floqix.com/), in plain HTML, CSS, and JavaScript |
| [`docs/`](.) | This page, the [guide](guide.md), which says what Floqix stores and sends and what isn't built yet, the screenshots, and the logo |

How each part works, and why it's built that way, is in the `CLAUDE.md` in its folder, which Claude Code reads as it works there. Start with [`CLAUDE.md`](../CLAUDE.md) at the root and [`app/ui/CLAUDE.md`](../app/ui/CLAUDE.md). The code's style is in the [`coding-style`](../.claude/skills/coding-style/SKILL.md) skill.
