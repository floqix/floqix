# Audit

Where Floqix stands in search, and what's left to do. Newest check first. Update it whenever you change something in [SKILL.md](SKILL.md)'s lists, or run the assistant panel.

## 27 December 2026, IndexNow

- Added IndexNow, once merged and published: the key file at floqix.com's root, and after each deploy, a submission of the pages it changed (see "IndexNow" in `site/CLAUDE.md`). The pages as they were before weren't submitted, as IndexNow asks.
- The user said they use Bing Webmaster Tools. Whether floqix.com is verified there, and its sitemap submitted, is still to be checked: item 3 of the list below.

## 27 December 2026, later

- Added, once merged and published: `robots.txt`; `sitemap.xml`, with the release notes dated by the newest version; a canonical link on each page; `WebSite` and `SoftwareApplication` markup on the home page, with `softwareVersion` and `releaseNotes`; and the release notes at `/releases/`, with an Atom feed (see "Release notes" in `site/CLAUDE.md`). No `Organization` markup yet.
- The newest version is now in the published home page's HTML, where only `page.js` used to fill it in, so crawlers that run no JavaScript see it.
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
2. With the user's OK: the repository's description, more topics and the social preview.
3. The user verifies floqix.com in Google Search Console and Bing Webmaster Tools, and submits the sitemap.
4. Make the `<title>` and the questions match what people ask (see "The website" in SKILL.md).
5. Work through "Open now" in submissions.md: the pull requests the user approves, and drafts of the forms and posts for the user to send, starting with a Show HN post.
6. Run the assistant panel and record the answers here.
