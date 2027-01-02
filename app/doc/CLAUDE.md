# app/doc

Floqix's documentation, published with the website at https://floqix.com/docs/: what each part of the app does, what you can set, and how to get something done. Each page is a Markdown file in `pages/`, with pictures of the app from `images/`, which a script takes. The program in `src/` writes them as plain HTML, with one stylesheet and a small script, and no framework.

`docs/`, at the repository's root, is something else: what people read on GitHub beyond the README. Its `guide.md` has what belongs to no page of the app: what Floqix stores and sends, and what isn't built yet (see "The guide" in `docs/CLAUDE.md`).

## Running it

In this folder, after `npm install`:

- `npm start` builds the documentation into `dist/`, which git ignores, and serves it at http://localhost:4000/docs/ with the rest of the website around it. It builds again after each change, so reload the page to see one.
- `npm test` and `npm run typecheck` check the program, and the pages too: that each page of the app has one here, that each link goes to something that's there, that each page's description fits in a search result, and that each picture is on a page. GitHub runs both on a pull request, and builds the documentation as it would to publish it (`.github/workflows/website.yml`).
- `npm run pictures` takes the pictures again (see "The pictures").

## Design

As the user said, the documentation doesn't have to look like the home page, so it has a design of its own. `DESIGN.md` records it, and the brief it was built from is in `.impeccable/surfaces/`. They picked it on 1 January 2027, from four that they could try.

- **What they picked** is the layout that people who read documentation already know: every page in a list on the left, the page in the middle, and its sections on the right, with a search in the header. Settings are in a table, and each step of a guide has its picture under it, with a ring around the part of the app that the step is about.
- **What they turned down,** so don't bring it in with some other change:
  - The screen first on each page, with a number on each of its parts and what each one does in a list below, where pointing at either lights up both. The home page was the app's window, numbered the same way.
  - One picture that stays in view beside a guide and changes with each step, with an arrow to where to click, and what you need in a yellow box.
  - A colour and a shape for each feature, which fill the top of its page, and make up the home page.

## Which pages there are

As the user asked, the documentation has the same pages as the app, so that someone looks for a thing in the same place in both:

- **Each top-level page of the app has a page of its own here:** Sessions, Projects, Tasks, Hosts, Skills, Performance, and Settings. They're under In the app in `pages/index.md`, with the names and in the order that they have in the app's sidebar. So a change that adds a page to the app, renames one or takes one out does the same here. A test fails as long as the two have different pages.
- **A page with different branches has a sub page for each.** Those are the kinds of what it's about, such as Containers and SSH hosts under Hosts, or MCP servers and Plugins under Skills. They're also the parts that someone would look up by themselves, with steps or a screen of their own, such as Permissions under Sessions. What the sub pages share, and how to choose between them, is on the page itself, which links to each where it comes up.
- **A how-to guide is a sub page too,** of the page that it's about, such as Work through a list under Tasks.
- **A part with little to say stays a section of its page,** such as each tab of Performance and of Settings.
- **What isn't about a page of the app goes under another heading,** such as installing it, under Get started.

A sub page's file is in a folder named after its page, as `hosts/ssh-hosts.md` is for `hosts.md`, and `index.md` lists it inside that page's item. The build fails where the two disagree. A sub page has none of its own.

## Writing a page

Its file's name is its URL: `pages/tasks/task-list.md` is https://floqix.com/docs/tasks/task-list/. So choose it well. When one that's been published has to move, add its old file and its new one to `redirects.json`, which leaves a redirect at the old URL, so that the links to it elsewhere go on working. A heading's anchor can't have one.

1. Read "In the documentation" in the `user_facing_language` skill's `writing.md`, for the words, and a page of the same kind: `tasks.md` for a page of the app, `hosts.md` for one with sub pages, `sessions/permissions.md` for a sub page, or `hosts/ssh-hosts.md` for a how-to guide.
2. Write it. A page on a part of the app says what it's for, shows its screen, then has the steps for what people do there most, what they can set, and what it doesn't do. A how-to guide has what someone needs, the steps, what to do when one fails, and how to undo it. Each setting has what it does, its choices, its default and where it is.
   - **Each fact is on one page,** that of what it's about, and the others link to it, as two pages that say the same would soon disagree. So a setting is on the page of what it changes, and `settings.md` only says which page that is. When a new page takes something over, take it out of the page that had it in the same change.
   - **A step is one thing to do in one place of the app, with its picture right under its words.** When it takes two places, such as a project's page and then its chat, it's two steps. Only a step with nothing new to show has no picture, as it's done outside the app, or an earlier step or another page shows it.
3. Add it to `pages/index.md`: a page of the app with what it's for after its link, and a sub page by its name alone. The list of pages beside each page, and Previous and Next under it, come from there, in the same order. The name there has to be short, where the page's own title says it in full: SSH hosts is "Run Claude Code on a remote server over SSH". The build fails on a page that isn't listed.
4. Look at it in a browser, on a computer and at a phone's width, in the light and the dark theme, and on GitHub, where people read the Markdown too.

There's no front matter: GitHub would show it above the page, and nothing needs it. A page's title, its description and its sections come from its text, and the date in its footer from git: the last commit that changed the page or one of its pictures, with the first version of Floqix that has that commit. So leave a page alone when nothing changes for the reader, as its date would say otherwise.

### What the Markdown becomes

Most of it is what Markdown always makes of it. What the pages are built from looks like what it's for, so that it reads well on GitHub too:

| In the Markdown | On the page |
| --- | --- |
| `# Title`, then a paragraph | The title and the lead. The lead is the page's description in search results too, so it has 160 characters at most, which a test checks. |
| `## Heading` | A section, which On this page lists. It links to itself, as a `###` does, for someone to copy its URL. |
| A numbered list where each item starts with `### Heading` | Steps, each with all that's under its heading, such as its picture. |
| A list where each item has a checkbox, `- [x] **Name.** Why.` | What someone needs before they start. |
| A table of two columns, where the first has only names in bold, each after its icon or without one | Names and what each means. The table's header row doesn't show. |
| Any other table | A table, such as of settings. Where the page is narrow, each row is a block, with each cell after its column's header, so every column needs one. A setting's first cell is `**Name**<br>What it does.<br>*Where it is*`. |
| A code block that starts ` ```sh On the server ` | Commands, with where they run above them, and Copy. Without words after the language, that's Terminal. Those with something to fill in, such as `<pairing code>`, have no Copy, as they wouldn't run as they are. |
| A quote that starts with `[!NOTE]` or `[!WARNING]` | A note or a warning. Any other quote fails the build. |
| A picture in a paragraph by itself | The picture in its panel, with its title, if it has one, as the caption. Without alt text, the build fails. |
| An image from `icons/` | The icon, drawn into the page, such as a task's status, in the hue it has in the app. In a sentence, it has the size and the colour of the words: `the project's ![actions](../icons/dots-vertical.svg) menu`. |

- **Links go from file to file,** as they do on GitHub: `tasks.md#what-you-can-set` to another page, and `../../../docs/guide.md` to any other file in the repository, which the published page opens on GitHub. The build fails on one whose file or heading isn't there, so a change to a heading, here or in the guide, shows at once what links to it.
- **The home page has a layout of its own** (`HomeLayout`): its picture beside the lead, then its sections, one under the other. What an item says after its link and a colon is what the page is for, and a list inside the item has the page's sub pages. The very first link is the page's one button, so it goes to what someone new does first. A paragraph in a section there is small print.

## The pictures

They're of the real app, started hidden as the end-to-end tests start it, with a mock claude, mock hosts and staged work. So they cost nothing, and have nothing of yours in them. Build the app in `app/ui/` first (`npm install`, then `npm run build`), then run `npm run pictures` here for all of them, or `npm run pictures -- tasks queue` for those of some scenes.

- **Each scene,** a class in `src/scenes/`, starts the app, does what someone would do there, and takes each picture on the way. It's named for what it shows, such as `tasks`, and `Scenes` has them all. `rollback` is left out on Windows, where its claude can't run, and `performance` has figures that the app measures, which differ each time. Stage a new one as "Taking the screenshots" in `docs/CLAUDE.md` says: the made-up shop's three projects (`shop.ts`), nothing written into the app's files that the app can do itself, and no path from this machine.
- **A ring goes around what the step is about,** in a picture's `ring`: what someone clicks or fills in, or what they should see. A picture that's there to show what a screen has on it has none. The ring's usual gap suits a button. Fields need more, in `ringGap`, as their labels are at its edge, and an item of a menu needs none, with others right above and below it.
- **A picture shows the part of the app that the step is about, at its real size,** as text that's been scaled down is hard to read. So it's no wider than a page has room for: 616 pixels under a step, and 660 anywhere else. Only a session beside the sidebar, at 688, and the list of tasks, at 704, need more, and a page shows them a little smaller. `dialogPicture` takes a dialog or some of its parts, and `partsPicture` some parts of a page. Where a step needs the whole window, make the window small, never the picture.
- **A picture that's wider than about 430 pixels has another for phones,** `tasks-narrow.webp` beside `tasks.webp`, as its text would be too small to read there. `dialogPicture` and `partsPicture` take it with the first, and `narrowPicture` takes it of the page or the chat, in the app's narrowest window or one that's just wide enough. Give the window the height that shows everything the page's words are about, and none that's empty.
- **The home page's picture runs off its panel,** which cuts it off just past the chat, and on a phone just above what Claude asks (see `.hero` in `docs.css`). So when what's in that window moves, check that both cuts still go through empty space.
- **When what the app shows changes,** take its scenes again, look at each new picture, and check the page's words against it, labels and alt text above all. Commit only those that show something else: one that only has its edges antialiased a little differently would change the date of its page.

## How it's built

`src/build.ts` builds the documentation into a copy of the website's files, `src/serve.ts` builds and serves it here, and `src/pictures.ts` takes the pictures. What they do is behind `DocsSite`, in `src/docs-site/`, `LocalServer` and `Scenes`.

- **`Pages` and `Page`** read the Markdown, **`PageRenderer`** writes a page's body as HTML, and **`PageLayout`** puts the rest of the page around it: `ArticleLayout` for most, `HomeLayout` for the home page.
- **`Redirects`** has a small page for each URL that a page had before it moved, from `redirects.json`, which opens the new one, at the same section. The build fails on one to a page that isn't there, or from one that still is.
- **`src/browser/`** has what the pages share in a browser: their stylesheet, `docs.css`, and their script, `docs.ts`, which the build has TypeScript's compiler write as JavaScript. All that a page says is there without the script. It only adds the search, the theme switch, Copy, and which section of the page you're in.
- **The search** looks through the sections of every page, and through the guide's, which **`Guide`** reads, for what belongs to no page of the app. What it finds in the guide says so, and opens on GitHub.
- **Nothing on a page comes from another server.** The fonts, Geist and Geist Mono, are the app's, with their licenses beside them.
- **The icons** in `icons/` are the app's: Mynaui's, whose notice is in `THIRD_PARTY_NOTICES.md` and goes out with the pages, and its own for a task's status. Only a session's hourglass and dot, `waiting.svg` and `read.svg`, are drawn for these pages. Take a new one from the app's set.

## Publishing

It goes out with the website's pages: with a release, or when the user says so, never because a change merged (see "Publishing" in `site/CLAUDE.md`). So the pages say what the app on `main` does, and reach people with the version that does it. A change to the app brings its change to them along, and before each version, the `release` skill goes through the pull requests merged since the last one for what they left out. The build adds each page to the website's sitemap, with the day it last changed, and a deploy tells search engines of those that changed (see "IndexNow" there).

The README links to the published pages, and nothing checks those links. So before you change a heading here, look for its anchor there too. A page or a heading that no release has published yet isn't on the website, so until one has, the README links to its Markdown. A page that moved keeps its old URL in the README until then, as that's where it still is, and the redirect takes over with the release.

## Still to come

Each page of the app has its page here. The plan that the user picked the design from also has these:

- **To get started:** your first session, which is part of `install.md` for now.
- **How-to guides:** try two approaches with a fork, and choose the skills and MCP servers for each project. The steps are in `sessions/fork-or-roll-back.md` and `skills.md`.
- **Reference:** keyboard shortcuts, which are in `sessions.md` for now, and how to fix a problem, which each page says for its own part.
- **In the app:** a link from each of its pages to its page here.
