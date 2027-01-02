# Audit

Where Floqix stands in search, and what's left to do. Newest check first. Update it whenever you change something in [SKILL.md](SKILL.md)'s lists, or run the assistant panel.

## 1 January 2027, the documentation

- **Ten pages at https://floqix.com/docs/,** once they're published, which is with the next release unless the user says sooner: a home page, installing Floqix, containers and SSH hosts, tasks, every setting, and five how-to guides. Each guide is titled for what people search for: running Claude Code on a remote server over SSH, in a Docker container, or from a list of tasks, limiting how many of its sessions run at once, and queueing a message while it works. Before, all of it was one page on GitHub, `docs/guide.md`, which keeps what has no page yet.
- **Each page has** a title, a description of 160 characters at most, a canonical link, `Article` and `BreadcrumbList` markup, its place in the sitemap with the day it last changed, and alt text on each picture. The website's menu, its footers and two of its questions link to them.
- **Google's AI features** can be turned off for a site in Search Console, which this skill didn't say. Every site is included until its owner does that, so there's nothing to turn on (see sources.md).
- **Once they're published:** check one of each kind with the Rich Results Test, submit the sitemap again in Search Console and Bing Webmaster Tools if the user has verified floqix.com there, and point the README's links at floqix.com/docs/ (see "Publishing" in `app/doc/CLAUDE.md`).

## 1 January 2027

As the user asked, every page that says what Floqix is was written again from nothing, around where Claude Code can run (see "The message" in `PRODUCT.md`).

- **The website,** once it's published, which is with the next release unless the user says sooner: a new title, description, headline, headings, questions, alt texts, structured data and card. "GUI", "Docker" and "SSH" are now in the title or the description, and the questions ask how to run Claude Code in a Docker container and whether it runs on a remote server. Before, the title was "Floqix · Claude Code, side by side", and only one answer said that it runs in containers and on SSH hosts.
- **The README,** from the merge on: where it runs comes first, and its first sentence is the website's. What was the manual is now `docs/guide.md`, a page of its own for searches such as how to set up Claude Code on an SSH host.
- **The repository's description and topics,** set the same day: "Desktop app (GUI) that runs Claude Code on your local machine, in a Docker container, or over SSH. In early development." Before, it was "A desktop app that runs as many Claude Code sessions as you like, side by side, and asks before any of them edits a file or runs a command. In early development."
- **Still the old words:** the five lists that Floqix was submitted to on 27 December 2026. Two have merged it since, and three pull requests are open (see submissions.md). The user decides whether to change those.
- Stars: 1. The social preview still isn't set.

## 27 December 2026, IndexNow

- Added IndexNow, once merged and published: the key file at floqix.com's root, and after each deploy, a submission of the pages it changed (see "IndexNow" in `site/CLAUDE.md`). The pages as they were before weren't submitted, as IndexNow asks.
- The user said they use Bing Webmaster Tools. Whether floqix.com is verified there, and its sitemap submitted, is still to be checked: item 3 of the list below.

## 27 December 2026, later

- Added, once merged and published: `robots.txt`; `sitemap.xml`, with the release notes dated by the newest version; a canonical link on each page; `WebSite` and `SoftwareApplication` markup on the home page, with `softwareVersion` and `releaseNotes`; and the release notes at `/releases/`, with an Atom feed (see "Release notes" in `site/CLAUDE.md`). No `Organization` markup yet.
- The newest version is now in the published home page's HTML, where only the page's script used to fill it in, so crawlers that run no JavaScript see it.
- A search for "floqix", "github floqix/floqix" and `site:floqix.com`, in the search tool sessions have, found nothing of Floqix's: it isn't indexed there yet. GitHub's traffic for the 14 days before showed 13 visitors, none from a search engine.
- Every merged pull request up to #312 has a release notes label.

## 27 December 2026

### floqix.com

- `robots.txt`: missing (404). Every crawler is allowed by default, but there's no sitemap line.
- `sitemap.xml`: missing (404).
- `<link rel="canonical">`: missing.
- Structured data: none (no JSON-LD).
- `llms.txt`: missing. Optional (see "llms.txt" in SKILL.md).
- `<title>`: "Floqix · Claude Code, side by side". It has the brand and "Claude Code", but no category words such as desktop app or GUI.
- Meta description and Open Graph tags: present and accurate, with a 1280×640 `social.png`.
- Headings: one `<h1>` ("Claude Code, side by side."), sections in `<h2>`, features in `<h3>`. Good.
- Search Console and Bing Webmaster Tools: unknown. Ask the user whether floqix.com is verified in either.

### GitHub repository

- Description: accurate, but starts with "A desktop app that runs…", without "Claude Code" in its first words or "GUI" anywhere.
- Topics: 8 of 20 (agentic-coding, ai-agents, claude, claude-code, desktop-app, developer-tools, electron, git-worktree).
- Website field: https://floqix.com. Good.
- Social preview: not set, so links show GitHub's generated card. `site/social.png` fits.
- Discussions: off.
- Stars: 0.

### Elsewhere

- Not in `hesreallyhim/awesome-claude-code`. Its submissions were paused the same day, so it waits in "Later" in submissions.md.
- Pull requests opened the same day on five other lists (see submissions.md).
- Not named in the December 2026 roundups of Claude Code GUIs (those listed under "Open now" in submissions.md).
- Assistant panel: not run yet.

### To do, in order

1. ~~Add `robots.txt`, `sitemap.xml`, the canonical tag and JSON-LD to `site/`~~: done with the release notes, but for `Organization`. Once they're published, check them with the Rich Results Test and URL Inspection.
2. ~~The repository's description and more topics~~: done on 1 January 2027. The user uploads the social preview, `docs/logo/floqix-social.png`.
3. The user verifies floqix.com in Google Search Console and Bing Webmaster Tools, and submits the sitemap.
4. ~~Make the `<title>` and the questions match what people ask~~: done on 1 January 2027. Look at which queries find the page once it's indexed, and adjust them to those.
5. Work through "Open now" in submissions.md: the pull requests the user approves, and drafts of the forms and posts for the user to send, starting with a Show HN post.
6. Run the assistant panel and record the answers here.
