# site

The Floqix website: a home page and the release notes (`releases/`), in plain HTML, CSS and JavaScript, with no dependencies, published at https://floqix.com/, but only with a release or when the user says to (see "Publishing"). There's no build step, but for one script that fills the release notes in from GitHub as the site is published (see "Release notes"). The documentation, at https://floqix.com/docs/, is published with it, from `app/doc/`, which has its own design and its own notes. Open `index.html` in a browser to see it, or serve the folder with any static server. Its design, the Shader portal world in the Indigo dusk colours, is recorded in `DESIGN.md`, and the decision behind it in `.impeccable/surfaces/index-html.md`.

## Before you change anything here

Study the app first, so you understand its features as they are today, not as the page or your memory has them. As the user asked:

- Read `PRODUCT.md`, which says what Floqix is and has the words every page says it in, the documentation (`app/doc/pages/`), which says what each part of the app does and where it stops, `docs/guide.md`, which says what it stores and sends and what isn't built yet, and `app/ui/CLAUDE.md` with the notes beside the parts of the app the change is about.
- Read the pull requests merged since the page last changed (`gh pr list --repo floqix/floqix --state merged`), as any of these can lag behind them.
- Where these disagree, the code decides. If you still aren't sure what a feature does, run the app (the `run-floqix` skill) and look.
- Before you change the headline, the subheadline, a picture, or which features the page shows and in what order, read the `product_features` skill (`.claude/skills/product_features/SKILL.md`). It says how much each feature counts, and which ones can't lead.

As the user asked, also read the `seo` skill in full before any change here, however small: `.claude/skills/seo/SKILL.md` and every file beside it (`sources.md`, `audit.md`, `submissions.md` and any added since). Every page here is how people and AI assistants find Floqix, so a change that reads well can still hide it from search.

Before you write or redo a page, or decide what goes where on it, read the `product_marketing` skill (`.claude/skills/product_marketing/SKILL.md`) too. It has the method, for any product: how to choose what leads, what each part of a page has room for, and how to check the result with a reader who has never heard of the product.

The page may say only what the app does. A feature that isn't built, or is in progress, is said to be so.

## Who it's for, and what it says

The visitor is a developer who already runs Claude Code, and whose work has outgrown the laptop it runs on (see "Users" in `PRODUCT.md`). The page says what Floqix is and where it runs Claude Code, then what it does, then what it can't, in the words of "The message" there. To change what the page says Floqix is, change that first, then every place it lists.

- The page goes out with a release, so it can say what's on `main`. When the user has it published between two releases, check first that it claims nothing that the latest one doesn't have.
- Describe the app, never the sample project in its screenshots. No session names, file names, code or other text from the screenshots' project, such as "shop", "docker-1" or "Retry lost payments", goes in the page's own words: not in its copy, its labels, its alt text, or its captions. Say what a screenshot shows in general terms, such as "an edit that's waiting for your answer, as a diff".
- Every sentence tells the visitor something about the app. No filler, no story for its own sake, no claims the app can't back.

## Files

- `index.html`: the page. The hero; "What Floqix does", six features down a spine of light, what sets Floqix apart first; "Also in Floqix", with what anyone would expect of it in its intro; three facts about Floqix; the downloads; the questions, in the words people search with, among them what Floqix doesn't do; and the footer.
- `styles.css`: all the styles, with the colours and type as custom properties at the top, under the names that `DESIGN.md` gives them.
- `fieldOfLight.js`: the field of light, drawn with WebGL: the hero's, a still frame where each ribbon is a session, laid out in units of the app window so the field follows the window at every width, and the spine down "What Floqix does", which moves. Without WebGL the page keeps its CSS; with reduced motion the spine holds still too.
- `downloads.js`: the download button for the visitor's operating system, and the links to the latest release.
- `releases/`: the release notes (see "Release notes"): `index.html`, the page without its versions; `releases.js`, its Copy link, the rail's mark on the version in view and the menu of versions on narrow screens; and `summaries.json`, a sentence or two for each version.
- `scripts/releaseNotes.mjs`: fills the release notes in as the site is published. Not part of the site.
- `robots.txt`: lets every crawler in, and names the sitemap, which the script writes.
- `images/`: crops of the app's real screenshots, each from one moment of it. `images/SOURCES.md` lists where each comes from.
- `host.sh`: not part of the page, but the script that the app's Add a host has the user run on a Linux host (see "The script for Add a host"). It downloads `host-server.tar.gz` from the site, which isn't in this folder: the workflow packs it as it publishes.
- `docs/`, which the pages link to, isn't in this folder: website.yml builds it from `app/doc/` as it publishes the pages (see the `CLAUDE.md` there). To see the pages with it, run `npm start` in `app/doc/`, which serves both.
- `DESIGN.md` and `.impeccable/`: the pages' design, as the `impeccable` skill records it. Not part of the site, as website.yml leaves out the folder's `.md` and `.json` files.
- `favicon.svg`, `favicon.ico`, `apple-touch-icon.png` and `social.png`: the logo's files for the page, copies of those in `docs/logo/` (see the `CLAUDE.md` there), whose mark `index.html`'s header and footer also draw inline. The page names `social.png`, the card a shared link shows, by its absolute URL, https://floqix.com/social.png, as link previews need one: it's the one URL of the site's own that isn't relative, so change it if the domain changes.

## The hero

As the user asked, the hero holds one moment and nothing in it moves: a session waiting for you. The window shows that session asking whether to make an edit (`images/app-asking.webp`), `fieldOfLight.js` draws the field as one still frame with that session's ribbon in gold, and a ring marks where the ribbon crests under the window. What's around that moment says where Claude Code can run, which is what sets Floqix apart: the session that asks is in a container, as its label says, the sidebar has others on the local machine and on an SSH host, and the status line counts the four by where they run. If the screenshot changes, keep the label, the ring and the status line true to it.

## GitHub's mark

The "Source on GitHub" button carries GitHub's mark, as the user decided on 19 December 2026: the path of `mark-github-16.svg` from Primer's Octicons (https://github.com/primer/octicons), unchanged. Octicons' MIT license doesn't cover GitHub's logos. They're GitHub's trademarks, and Octicons' README points to GitHub's logo guidelines for them (https://brand.github.com/foundations/logo). Those allow the mark as a button that links to your project on GitHub, and ask that it:

- stays as GitHub drew it, with no change to its shape and no effects;
- is white or black, so here it's white, though the button's words are gold;
- never suggests that GitHub endorses Floqix, and is less prominent than Floqix's own name.

Their legal section also asks for GitHub's written permission for any use of its logos, without saying how that fits the uses they list as allowed. So use the mark only on links to the repository, and read the guidelines again before using it anywhere new. It needs no entry in `THIRD_PARTY_NOTICES.md`, which holds the notices licenses require: the guidelines ask for none.

## The script for Add a host

New project's Add a host shows a command to run on the Linux host being added, which downloads `host.sh` from https://floqix.com/host.sh and runs it as root (see `SshHostCommand` in the app's `src/lib/host-kind/ssh-host-kind/`). It does what takes root, then installs Floqix's host server as the user who ran it, which does the rest as in the container (see "On an SSH host" in `app/host/CLAUDE.md`). It's here for the command to be short, as the user found one with the whole script in it "very long" and "error prone", and asked for a more standard way.

- As root it does two things only: it adds `floqix`, a second name for the user who ran it, which the app logs in as, so it asks for no username, and it keeps that user's services running while they're logged out. Put nothing else there: what can run as the user goes in `packaging/ssh-host/install.sh` in `app/host/` or the host server's own setup, and what a container needs too goes in the latter.
- As the user asked, the app doesn't go through the host's own SSH server, and the script changes nothing about it. The app's key can only connect to Floqix's server.
- **A merge that changes it doesn't publish it.** It's published with the server it installs, once a release has published an image of the container, both as they were in the commit that image was built from (see "Versions" in `app/host/CLAUDE.md`). Then whoever adds a host next runs it as root, in every version of the app. So check it before it merges with `npm run check:ssh-host` in `app/host/`, which the workflow runs too, as the end-to-end tests do from the app (see "Checking a change" in `app/host/CLAUDE.md`). GitHub Pages may serve the old one for ten minutes more.
- With the old copies that GitHub Pages may still serve, the script and the server it downloads each have to work with the other's version from before. So to move something that the script runs in the server's archive, first merge a script that takes it from both places, then move it in a later merge, once a release has published that script. `npm run check:ssh-host` doesn't catch a mistake here, as it checks your copy of both.
- Every version of the app gets the newest script, so once one is released that shows its command, it has to keep taking that: the pairing code on its stdin, the app's public key as `$1`, and the port as `$2`, or 2222 without it.
- It installs no packages, so a host without OpenSSH's server is told how to get it: the package can start an SSH server of its own, which opens the host to the network, and that's for the user to decide. Whatever stops it, it says what to do next, as Add a host can only wait.
- The commands at its top undo it.
- It's POSIX sh, as the command runs it with `sh`, and all of it is in functions that its last line calls, so a truncated download runs nothing.

## Release notes

As the user asked, the website lists every version's pull requests, each as one line with its link, to make Floqix easier to find, in web search and for AI assistants, as the `seo` skill says. It's the design the user picked on 27 December 2026 from a review of five, option E, built for search: one page, not one per version, so no page is thin; each version's heading says "Floqix v1.8.0", and its summary leads, in the words people search with; its pull requests are grouped as New, Improved and Fixed, and those under the hood are folded, with a link to the full list on the GitHub release; each has a date in a `<time>` element and a Copy link; and a rail of versions sits beside them, which becomes a menu on narrow screens. The user turned down a plain list of every pull request, which would be mostly noise, highlights on a spine, and a page per version.

- **The script fills it in, as the site is published.** `scripts/releaseNotes.mjs` reads the releases and each pull request's labels from GitHub's API, and writes into the copy that website.yml publishes: the versions between `<!-- versions -->` and `<!-- /versions -->` in `releases/index.html`, and the date between `<!-- updated -->` and its end; `releases/feed.xml`, an Atom feed; `sitemap.xml`; and, on the home page, the newest version, its date and its notes' link in the downloads, and its `softwareVersion` and `releaseNotes` in the `SoftwareApplication` markup. So it's all in the HTML, for the AI crawlers that run no JavaScript. To see it, run it on a copy: `cp -r site /tmp/site && GH_TOKEN=$(gh auth token) node site/scripts/releaseNotes.mjs /tmp/site`, then serve `/tmp/site`. When GitHub's API doesn't answer after a few tries, it fails, and none of the pages are published, so floqix.com keeps those it has, rather than losing its release notes, feed and sitemap until the next release. Once GitHub answers again, re-run the run's failed jobs, `gh run rerun <run> --failed`, which publishes them.
- **Groups come from labels.** Each pull request takes `new`, `improved`, `fixed` or `under-the-hood` as it's opened (see "Worktrees" in the repository's `CLAUDE.md`); Dependabot's `dependencies` counts as under the hood. One without goes in Other changes, and the script warns. `.github/release.yml` groups the release on GitHub the same way, and the app's What's new leaves out what's under the hood. Every pull request up to #312 was labelled once, by hand, on 27 December 2026.
- **Summaries are written, not generated.** Each version's sentence or two in `releases/summaries.json` is written for it, from its pull requests, before its tag is pushed (see "Write the summary" in the `release` skill), as Google treats pages made by automation with no care as spam. A version without one shows its pull requests alone, and the script warns.
- **A release publishes it.** `release.yml` starts the release on GitHub with the summary and a link to the version here, then has website.yml publish the pages (see "Publishing"), as the script finds the version only once its release is there.
- Its words follow "Keeping it true" too: a summary says only what the version's pull requests did.
- **One menu on both pages.** As the user asked, the header's menu has the same links on the home page and here, in the same order, and marks the page you're on (`aria-current`). Change one, change both. Below 1180px its gap is just enough for the six links beside the mark down to 951px, under which they're hidden, so check that width after adding one.

## Downloads

The page follows each new release with nothing to change here, as the user asked. `downloads.js` asks the GitHub API for the latest release as the page loads, replaces each download link with the file whose name ends the same way (`ENDINGS` in `downloads.js`), and fills in the version, the date and the release-notes link. If the release workflow changes how it names the installers, update `ENDINGS`.

So nothing in `index.html` in the repository names the latest version, though the copy that's published does, as the release notes' script writes the newest one in (see "Release notes"); `downloads.js` points the release-notes links at the version's notes on `releases/`, not on GitHub. Its download links go to the latest release's page (`releases/latest`), where the visitor picks the file, and its version reads "Latest release" with no date, until `downloads.js` fills them in. That's what a visitor sees without JavaScript, or when GitHub's API rate-limits the page, as it does after 60 requests in an hour from one IP address.

## Publishing

**Never publish the website's pages, except with a release, or when the user says to, as in "publish the website".** As the user asked on 28 December 2026, that holds even once a change to them has merged: a merge publishes none of it, so tell the user that it goes out with the next release.

- **A release publishes the pages as they were at its tag**, as `release.yml` has `.github/workflows/website.yml` do once the version's release is there. So they say what the version does, and what merges while it's being made waits for the next, which matters most for the documentation. `site/` on `main` can be ahead of floqix.com, and each change there has to be ready to publish as it merges: check it as "Checking a change" says first. After a release, check that its run of website.yml passed, and re-run it if it failed (`gh run rerun <run ID> --failed`), as no later merge publishes the pages in its place.
- **When the user says to**, `gh workflow run website.yml --repo floqix/floqix --ref main -f pages=true` publishes the pages as they are on `main`, as Run workflow on its Actions page does with the box for them checked.
- **What a host downloads goes out with each image of the container**, which no merge publishes either (see "Versions" in `app/host/CLAUDE.md`): `host-image.yml` starts website.yml once it has published one, and every deploy takes `host.sh` and the host server's files from the commit that the latest image was built from. So a release of the container alone leaves the pages as they were last published, and publishing the pages leaves what a host downloads as it was.
- **The `website` branch** is what keeps the two apart. It holds the pages as they were last published, with the release notes filled in, and every deploy takes them from there. website.yml makes it afresh each time it publishes them, as one commit, whose message names the commit on `main` they're from, so `git diff <that commit> origin/main -- site app/doc` shows what the next release publishes. Never change it by hand or delete it: without it, nothing deploys until the pages are published again.

As the user decided on 19 December 2026, GitHub Pages publishes the site at https://floqix.com/, the user's own domain. website.yml deploys it without the notes (`*.md`) or the images' `.json` files, and with what a host downloads, as it was in the commit the latest image was built from: `host.sh`; the host server's files, which an SSH host is set up from, and which a container or an SSH host updates itself from (see "Updating itself" in `app/host/CLAUDE.md`), packed as `host-server.tar.gz` (`app/host/packaging/pack.sh`) from `app/host/`, with that image's version; and `host-server.json`, which says that version and the `Protocol.VERSION` it speaks, for the app to tell which hosts have an update (see "Versions" in `app/host/CLAUDE.md`). It reads the commit and the version from the image's labels and environment in the registry. It first checks setting an SSH host up, on Ubuntu and Fedora, as it does on each pull request that changes either folder, and deploys nothing if that fails. Pages can be turned off under the repository's Settings, Pages.

- The domain is set in those settings, with HTTPS enforced, and not by a `CNAME` file, as the workflow deploys an artifact rather than a branch. GitHub's own URL for the site, https://floqix.github.io/floqix/, and www.floqix.com redirect to it.
- Its DNS is at GoDaddy, which the user manages: four A records for the domain itself, to GitHub Pages' addresses (185.199.108.153 to 185.199.111.153), and `www` as a CNAME to `floqix.github.io`.
- The page's links are relative, so it works at the domain's root and from GitHub's sub-folder alike. Keep them relative. What crawlers read by itself takes absolute URLs, at floqix.com: each page's canonical link, the structured data, `robots.txt`, and what the release notes' script writes into `sitemap.xml` and `releases/feed.xml`. Change them too if the domain changes, with floqix.com in website.yml's IndexNow steps (see "IndexNow").
- As the user asked on 19 December 2026, the README links the site under its title, and the repository's Website field on GitHub, in its About box, points to it too, so search engines can find the site through GitHub. If the URL changes, change both.

## IndexNow

As the user asked on 27 December 2026, website.yml submits each page that a deploy changes to IndexNow (https://www.indexnow.org), so that Bing and the other search engines that take part crawl it again within minutes, rather than whenever they next come by. They share what one of them is told, so one request, to `api.indexnow.org`, reaches them all. Google doesn't take part. The user uses Bing Webmaster Tools, which shows the URLs that IndexNow received.

- **The key** is `INDEXNOW_KEY`, at the top of website.yml. The deploy writes it into the site as `<key>.txt`, holding the key alone, which floqix.com serves from its root, and which is how IndexNow checks that a submission comes from the site. It isn't a secret: anyone can read it there. To change it, change that line, and the next deploy publishes the new file.
- **Only the pages that changed.** IndexNow asks for those alone, and not for pages as they were before the site used it, so nothing was submitted when it was set up. Before it uploads the site, the deploy job compares each page in the sitemap, and in the one floqix.com serves, with what floqix.com serves now, byte for byte. The `indexnow` job then submits those that differ, once they're published: a page that's new, changed or gone. A deploy that changes no page, such as one for what a host downloads, submits nothing. So a new page needs only its URL in the sitemap, which the release notes' script writes (see "Release notes").
- **GitHub Pages' CDN** keeps each page for up to ten minutes, but drops its copies as a deploy finishes: on 27 December 2026, floqix.com served a deploy's pages within 13 seconds, where the CDN's copies of those before still had more than five minutes to go. So the comparison sees what the last deploy published, and a search engine that crawls a submitted page gets the new one. Neither a query string nor `Cache-Control: no-cache` gets a fresh copy from the CDN, so nothing here asks for one.
- **It never stops the site publishing.** Finding the pages can fail without failing the deploy, and the `indexnow` job runs after it. IndexNow answers 200 once it has the pages, or 202 while it checks a new key. The job fails when IndexNow can't read the request (400) or doesn't find the key in the key file (403), as neither goes away by itself, and only warns on anything else, such as too many requests (429).

## Keeping it true

The page makes no claim the app can't back: no invented users, quotes or numbers, and it says what isn't built yet. It says Floqix is in early development, as the README does: under the hero's download button, beside the downloads, in the first question and at the top of the release notes (see "Early development" in the repository's `CLAUDE.md`). The Windows installer is signed from v1.2.0 on, and the Mac apps from v1.10.0 on (see "Installers" in `app/ui/CLAUDE.md`), so neither the page nor the README has a note about signing. When a feature ships, or a "not yet" in the questions becomes true, update the page with it. The screens are the app's own, so retake them as `docs/CLAUDE.md` says when the app changes how they look.

## Checking a change

Screenshot it with headless Edge, at 320, 390, 768 and 900px wide as well as on a desktop: the layout can hold at a breakpoint and break between two, as the hero's status line ran over its label from 700 to 900px. Two things to know:

- Headless Edge won't make a window narrower than about 500 pixels, so a 390-pixel screenshot of the page lays it out too wide. To see a phone width, put the page in an `<iframe>` of that width and screenshot the frame.
- `fieldOfLight.js` keeps WebGL's drawing buffer (`preserveDrawingBuffer`), because without it headless screenshots catch the field blank between frames. Add `--run-all-compositor-stages-before-draw` too, or a capture can catch the canvas before it's drawn.
