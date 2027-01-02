# app/doc

Floqix's documentation, published with the website at https://floqix.com/docs/: what each part of the app does, what you can set, and how to get something done. Each page is a Markdown file in `pages/`, with pictures of the app from `images/`, which a script takes. The program in `src/` writes them as plain HTML, with one stylesheet and a small script, and no framework.

`docs/`, at the repository's root, is something else: what people read on GitHub beyond the README. Its `guide.md` has what no page here covers yet (see "The guide" in `docs/CLAUDE.md`).

## Running it

In this folder, after `npm install`:

- `npm start` builds the documentation into `dist/`, which git ignores, and serves it at http://localhost:4000/docs/ with the rest of the website around it. It builds again after each change, so reload the page to see one.
- `npm test` and `npm run typecheck` check the program, and the pages too: that each link goes to something that's there, that each page's description fits in a search result, and that each picture is on a page. GitHub runs both on a pull request, and builds the documentation as it would to publish it (`.github/workflows/website.yml`).
- `npm run pictures` takes the pictures again (see "The pictures").

## Design

As the user said, the documentation doesn't have to look like the home page, so it has a design of its own. `DESIGN.md` records it, and the brief it was built from is in `.impeccable/surfaces/`. They picked it on 1 January 2027, from four that they could try.

- **What they picked** is the layout that people who read documentation already know: every page in a list on the left, the page in the middle, and its sections on the right, with a search in the header. Settings are in a table, and each step of a guide has its picture under it, with a ring around the part of the app that the step is about.
- **What they turned down,** so don't bring it in with some other change:
  - The screen first on each page, with a number on each of its parts and what each one does in a list below, where pointing at either lights up both. The home page was the app's window, numbered the same way.
  - One picture that stays in view beside a guide and changes with each step, with an arrow to where to click, and what you need in a yellow box.
  - A colour and a shape for each feature, which fill the top of its page, and make up the home page.

## Writing a page

Its file's name is its URL: `pages/guides/task-list.md` is https://floqix.com/docs/guides/task-list/. So choose it well, and don't rename it once it's published, as nothing would redirect the old URL.

1. Read "In the documentation" in the `user_facing_language` skill's `writing.md`, for the words, and a page of the same kind: `tasks.md` for a feature, `guides/claude-code-over-ssh.md` for a how-to guide, or `settings.md` for reference.
2. Write it. A feature's page says what it's for, shows its screen, then has the steps for what people do there most, what they can set, and what it doesn't do. A how-to guide has what someone needs, the steps, what to do when one fails, and how to undo it. Each setting has what it does, its choices, its default and where it is, and is in `settings.md` too.
3. Add it to `pages/index.md`, under the heading it belongs to. The list of pages beside each page, and Previous and Next under it, come from there, in the same order. The build fails on a page that isn't listed.
4. If `docs/guide.md` had a part about it, take that out in the same change, once the page says all that it did, and add the page to the list at the guide's top.
5. Look at it in a browser, on a computer and at a phone's width, in the light and the dark theme, and on GitHub, where people read the Markdown too.

There's no front matter: GitHub would show it above the page, and nothing needs it. A page's title, its description and its sections come from its text, and the date in its footer from git: the last commit that changed the page or one of its pictures, with the first version of Floqix that has that commit. So leave a page alone when nothing changes for the reader, as its date would say otherwise.

### What the Markdown becomes

Most of it is what Markdown always makes of it. What the pages are built from looks like what it's for, so that it reads well on GitHub too:

| In the Markdown | On the page |
| --- | --- |
| `# Title`, then a paragraph | The title and the lead. The lead is the page's description in search results too, so it has 160 characters at most, which a test checks. |
| `## Heading` | A section, which On this page lists. |
| A numbered list where each item starts with `### Heading` | Steps, each with all that's under its heading, such as its picture. |
| A list where each item has a checkbox, `- [x] **Name.** Why.` | What someone needs before they start. |
| A table of two columns, where the first has only names in bold, each after its icon or without one | Names and what each means. The table's header row doesn't show. |
| Any other table | A table, such as of settings. On a phone, each row is a block, with each cell after its column's header, so every column needs one. A setting's first cell is `**Name**<br>What it does.<br><small>Where it is</small>`. |
| A code block that starts ` ```sh On the server ` | Commands to copy, with where they run above them. Without words after the language, that's Terminal. |
| A quote that starts with `[!NOTE]` or `[!WARNING]` | A note or a warning. Any other quote fails the build. |
| A picture in a paragraph by itself | The picture in its panel, with its title, if it has one, as the caption. Without alt text, the build fails. |
| An image from `icons/` | The icon, drawn into the page, such as a task's status in the colour it has in the app. |

- **Links go from file to file,** as they do on GitHub: `tasks.md#what-you-can-set` to another page, and `../../../docs/guide.md` to any other file in the repository, which the published page opens on GitHub. The build fails on one whose file or heading isn't there, so a change to a heading, here or in the guide, shows at once what links to it.
- **The home page has a layout of its own** (`HomeLayout`): its picture beside the lead, its first section at the full width, then the sections that say what each page is for on the left, and those with titles alone on the right. A paragraph in a section there is small print.

## The pictures

They're of the real app, started hidden as the end-to-end tests start it, with a mock claude, mock hosts and staged work. So they cost nothing, and have nothing of yours in them. Build the app in `app/ui/` first (`npm install`, then `npm run build`), then run `npm run pictures` here for all of them, or `npm run pictures -- tasks queue` for those of some scenes.

- **Each scene,** a class in `src/scenes/`, starts the app, does what someone would do there, and takes each picture on the way, named for what it shows: `window`, `first-session`, `container`, `ssh-host`, `hosts`, `tasks`, `concurrency-limit`, `queue` and `settings`. Stage a new one as "Taking the screenshots" in `docs/CLAUDE.md` says: the made-up shop's three projects (`shop.ts`), nothing written into the app's files that the app can do itself, and no path from this machine.
- **A ring goes around what the step is about,** in `picture`'s `ring`: what someone clicks or fills in, or what they should see. A picture that's there to show what a screen has on it has none.
- **A picture that's shown more than 600 pixels wide has another for phones,** `tasks-narrow.webp` beside `tasks.webp`, as its text would be too small to read there. `narrowPicture` takes it, in the app's narrowest window or one that's just wide enough. Give the window the height that shows everything the page's words are about, and none that's empty.
- **When what the app shows changes,** take its scenes again, look at each new picture, and check the page's words against it, labels and alt text above all. Commit only those that show something else: one that only has its edges antialiased a little differently would change the date of its page.

## How it's built

`src/build.ts` builds the documentation into a copy of the website's files, `src/serve.ts` builds and serves it here, and `src/pictures.ts` takes the pictures. What they do is behind `DocsSite`, in `src/docs-site/`, `LocalServer` and `Scenes`.

- **`Pages` and `Page`** read the Markdown, **`PageRenderer`** writes a page's body as HTML, and **`PageLayout`** puts the rest of the page around it: `ArticleLayout` for most, `HomeLayout` for the home page.
- **`src/browser/`** has what the pages share in a browser: their stylesheet, `docs.css`, and their script, `docs.ts`, which the build has TypeScript's compiler write as JavaScript. All that a page says is there without the script. It only adds the search, the theme switch, Copy, and which section of the page you're in.
- **Nothing on a page comes from another server.** The fonts, Geist and Geist Mono, are the app's, with their licenses beside them.
- **The icons** in `icons/` are the app's: Mynaui's, whose notice is in `THIRD_PARTY_NOTICES.md` and goes out with the pages, and its own for a task's status. Take a new one from the app's set.

## Publishing

It goes out with the website's pages: with a release, or when the user says so, never because a change merged (see "Publishing" in `site/CLAUDE.md`). So the pages say what the app on `main` does, and reach people with the version that does it. The build adds each page to the website's sitemap, with the day it last changed, and a deploy tells search engines of those that changed (see "IndexNow" there).

Until a release has published it, https://floqix.com/docs/ isn't there. So for now the README links to the pages' Markdown on GitHub, as it's read from the moment it merges. Once it's published, point those links at the website, and take this paragraph out.

## Still to come

The ten pages that are here come first, of the 25 in the plan that the user picked the design from. The other 15:

- **To get started:** your first session, which is part of `install.md` for now.
- **Features:** permission prompts, fork and roll back, the agent map, sessions, projects, the side panel, skills with MCP servers and plugins, dictation, and performance.
- **How-to guides:** undo what Claude Code changed, try two approaches with a fork, and choose the skills and MCP servers for each project.
- **Reference:** keyboard shortcuts, and how to fix a problem.

The plan also has each page of the app link to its page here. Until something has a page, the home page says so and links to the guide.
