---
version: 1
slug: "pages-index-md"
primary_target: "pages/index.md"
related_targets: ["pages/tasks.md","pages/hosts/ssh-hosts.md"]
---

# Floqix's documentation

Scope: every page at https://floqix.com/docs/, a Read surface. `app/doc/` makes them from the Markdown in `app/doc/pages/`, all in one layout, with one of its own for the home page, `pages/index.md`. Plain HTML, CSS and a little JavaScript, published as static files beside the website.

Audience and job: someone who has Floqix, or is about to install it, and wants one thing: what a part of the app does, what a setting means, or how to get something done. Many land on an inner page from a search and never see the home page. The app is often open beside the page, so they look back and forth between a step and the screen it's about. They leave once it's done.

Proof on hand: the app's real screens, taken by a script with staged work in them, and the app's own words for each button and setting. Every limit is beside what it limits. No claim is there that the app can't back (see "Never say" in `PRODUCT.md`).

## Direction contract

THESIS: The layout that people who read documentation already know, done with care, so that nothing about the page has to be learned before the app does. It refuses the docs-template default: icon cards on the home page, tinted callouts everywhere, and screenshots dropped in edge to edge.

OWN-WORLD: White ground. Each picture of the app sits in a pale indigo panel, #eef0f9, with a ring in the one accent, Floqix's indigo #37489b, around the part a step is about. Ink #191c27, hairlines #e2e5ee, corners of 8 to 14 pixels. Geist, the app's own typeface, for words, and Geist Mono for commands alone. In the dark theme, the same on #12141c with the accent lifted to periwinkle, and the pictures stay light.

STORY: The reader sees where they are in the list of pages, reads in two sentences what this part is for, sees its screen at once, does the steps with the picture of each under it, and finds what it can't do, what to do when it fails and how to undo it before they need to ask.

FIRST VIEWPORT: A 60-pixel header: the mark with "Floqix Docs", search in the middle, three links at the right. Every page in a 272-pixel list at the left, this one tinted. In the middle, 704 pixels wide: the title at 40 pixels, the lead at 19, then the app's screen in its panel. The page's sections at the right. On the home page, the lead is beside a window of the app that runs off its panel, and under it "Get started", whose first link, Install Floqix, is the primary action.

FORM: Familiar docs, option A of the four that the user was shown as working demos on 1 January 2027. They picked it over the recommended B. seed:ddddfc74dc231dad

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Open decisions

- The dark theme wasn't in the demo that the user picked from, which said it would follow. It's there from the start, and follows the system until they choose.
- The user has asked since for the pages to follow the app's: each top-level page of the app has one, with sub pages under it for its branches (see "Which pages there are" in `CLAUDE.md`). So the home page lists them in the app's order, rather than by kind, and the guide on GitHub keeps only what belongs to none of them.
