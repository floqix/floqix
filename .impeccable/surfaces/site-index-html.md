---
version: 1
slug: "site-index-html"
primary_target: "site/index.html"
related_targets: []
---

# Floqix home page

Scope: the home page of Floqix's website, `site/index.html`, a Persuade surface. Plain HTML, CSS and a little JavaScript with no build step, published as static files.

Audience and job: developers who work with agents, most likely already running Claude Code with several sessions going, looking for a tool that fits how they work. The page gives them insight into the app without noise, and never uses text from the screenshots' sample project (see `site/CLAUDE.md`). They arrive from GitHub or a link, judge the tool by what it visibly does, and leave with the installer for their system or the source.

Proof on hand: the app's real screenshots in `docs/images/`, the README's features, the latest release (v1.2.0, 19 December 2026), and the code itself (no account, no telemetry). No testimonials, counts or logos exist, and none may be invented.

## Direction contract

THESIS: One field of light where every Claude Code session is a ribbon; the one that needs you is gold, beside the real app showing its question. It refuses the category default: a centred headline over a product screenshot on a flat dark gradient, then a row of icon feature cards.

OWN-WORLD: Indigo dusk. Void #060918 ground, ribbons of particle light from indigo #3A4890 through #5A6BB0 and periwinkle #8E9CE6 to mist #D2D7EE, fine film grain. Gold #FFC24B only for a session waiting for you and for hovers; rose #E79CA4 only inside the warm ribbon. Sofia Sans Extra Condensed 300 capitals for display, Sofia Sans for text and tiny tracked uppercase labels at the margins, Martian Mono only for paths and commands. Hairline rules, square 4px buttons: indigo fill, or gold outline.

STORY: The visitor sees four sessions working side by side and one stop to ask, understands that Floqix keeps every session in view and asks before it acts, reads what Floqix does for each session, six features in the order they meet them, each with a real screen, down a spine of light, trusts it because it runs their own claude and is open source with no account or telemetry, and downloads it for their system.

FIRST VIEWPORT: Tracked links across the top. Left: "CLAUDE CODE, SIDE BY SIDE." in giant condensed capitals, a short paragraph of subcopy, Download for Windows (Windows logo, indigo, the primary action) and Source on GitHub (gold outline, with GitHub's mark in white, as GitHub's logo guidelines ask), then the version line. Right: the real Floqix window, about half the width, on screen from the first frame. The field fills the page: ribbons arc over the window and sweep under it, one per session; only the session that asks carries a label, "Asks before it acts". The hero holds one moment and nothing in it moves, as the user asked: that session's ribbon is gold, a ring marks where it crests under the window, and the window shows its real question in place of the text box. Session status line at the bottom left.

FORM: Shader portal (catalog world webgl-shader-portal, adopted by the user from the declined row and made about Floqix, so not on my ordered list), in the Indigo dusk palette, with the content round's option 2 of 3, "A morning with four sessions", since retitled "How it works". seed:56e6f45692ebe277 (its record on this machine went with the first worktree, so `concept-seed --check-seed` reports it unknown. The roll's output survives in the transcript of the session that built the page, which reads, without the raw key: "ASSIGNED INDEX (restated for truncated readers): 7." and "SEED REFERENCE: seed:56e6f45692ebe277.")

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Open decisions

- Publishing: settled. The user had the site published with GitHub Pages on 19 December 2026, on their own domain, https://floqix.com/.
- Licensing, for the user under the repository's licensing rule: self-hosting the fonts (SIL Open Font License 1.1), and any Apple or Linux logos. The GitHub mark is settled: the user approved it on 19 December 2026.
- Screenshots: the hero's window, waiting on its question, places the main window's session list on the permission prompt's window. A screenshot taken at one such moment of the app would replace it.
