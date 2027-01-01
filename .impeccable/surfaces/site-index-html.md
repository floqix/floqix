---
version: 1
slug: "site-index-html"
primary_target: "site/index.html"
related_targets: []
---

# Floqix home page

Scope: the home page of Floqix's website, `site/index.html`, a Persuade surface. Plain HTML, CSS and a little JavaScript with no build step, published as static files.

Audience and job: a developer who already runs Claude Code on a laptop, and whose work has outgrown it: a long task stops when the lid closes, or the code belongs on a server, or Claude should have a container rather than all of their files (see "Users" in `PRODUCT.md`). They arrive from GitHub, a search or a link, judge the tool by what it visibly does, and leave with the installer for their system or the source. What the page says is in "The message" in `PRODUCT.md`, and it never uses text from the screenshots' sample project (see `site/CLAUDE.md`).

Proof on hand: the app's real screenshots in `docs/images/`, each version's release, and the code itself. No testimonials, counts or logos exist, and none may be invented.

## Direction contract

THESIS: One field of light where every Claude Code session is a ribbon; the one that needs you is gold, beside the real app showing its question. It refuses the category default: a centred headline over a product screenshot on a flat dark gradient, then a row of icon feature cards.

OWN-WORLD: Indigo dusk. Void #060918 ground, ribbons of particle light from indigo #3A4890 through #5A6BB0 and periwinkle #8E9CE6 to mist #D2D7EE, fine film grain. Gold #FFC24B only for a session waiting for you and for hovers; rose #E79CA4 only inside the warm ribbon. Sofia Sans Extra Condensed 300 capitals for display, Sofia Sans for text and tiny tracked uppercase labels at the margins, Martian Mono only for paths and commands. Hairline rules, square 4px buttons: indigo fill, or gold outline.

STORY: The visitor reads that Claude Code can run in Docker or over SSH, sees it in one window, with sessions on the local machine, in a container and on an SSH host, one of them asking, and understands that Floqix runs Claude Code where the work belongs. Down a spine of light they read what it does, six features, each with a real screen: choosing the place, setting a host up, tasks, the diff before an edit, a fork in its own worktree, and the agent map. They trust it because it runs their own claude, needs no account and is open source, find what it can't do said plainly, and download it for their system.

FIRST VIEWPORT: Tracked links across the top. Left: "CLAUDE CODE, IN DOCKER OR OVER SSH." in giant condensed capitals, on three lines, one sentence that says what Floqix is, Download for Windows (Windows logo, indigo, the primary action) and Source on GitHub (gold outline, with GitHub's mark in white, as GitHub's logo guidelines ask), then the line with the version, the systems, the license and that it's in early development. Right: the real Floqix window, about half the width, on screen from the first frame. The field fills the page: ribbons arc over the window and sweep under it, one per session; only the session that asks carries a label, "A session in Docker". The hero holds one moment and nothing in it moves, as the user asked: that session's ribbon is gold, a ring marks where it crests under the window, and the window shows its real question in place of the text box. The status line at the bottom left counts the sessions in each place.

FORM: Shader portal (catalog world webgl-shader-portal, adopted by the user from the declined row and made about Floqix, so not on my ordered list), in the Indigo dusk palette, with the content round's option 2 of 3, "A morning with four sessions", since retitled "What Floqix does" and given other features, with the design kept as it was. seed:56e6f45692ebe277 (its record on this machine went with the first worktree, so `concept-seed --check-seed` reports it unknown. The roll's output survives in the transcript of the session that built the page, which reads, without the raw key: "ASSIGNED INDEX (restated for truncated readers): 7." and "SEED REFERENCE: seed:56e6f45692ebe277.")

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Open decisions

- Publishing: settled. The user had the site published with GitHub Pages on 19 December 2026, on their own domain, https://floqix.com/.
- Licensing, for the user under the repository's licensing rule: self-hosting the fonts (SIL Open Font License 1.1), and any Apple or Linux logos. The GitHub mark is settled: the user approved it on 19 December 2026.
- Screenshots: settled. Since 1 January 2027, the hero's window is one real moment of the app, where it was pasted together from two (see `site/images/SOURCES.md`).
- The headline, for the user: "Claude Code, in Docker or over SSH" is Claude's recommendation. The others that read as clearly are under "The message" in `PRODUCT.md`.
