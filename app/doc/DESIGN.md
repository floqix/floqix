---
name: Floqix docs
description: "The manual beside the app: columns in their usual places, one typeface, one indigo, and the app's own screens, with a ring around what each step is about."
colors:
  accent: "#37489b"
  accent-dark: "#aab7f3"
  accent-hover: "#2a3570"
  accent-hover-dark: "#c8d1fb"
  soft: "#eef0f9"
  soft-dark: "#1e2231"
  bullet: "#838fc9"
  bullet-dark: "#6c79b8"
  selection: "#d5dbf5"
  selection-dark: "#3b4778"
  ground: "#fff"
  ground-dark: "#12141c"
  ink: "#191c27"
  ink-dark: "#e8eaf2"
  text: "#3d4252"
  text-dark: "#c3c8d7"
  muted: "#585d6e"
  muted-dark: "#9ba1b4"
  hover: "#f5f6fa"
  hover-dark: "#1a1d29"
  field: "#f3f4f8"
  field-dark: "#1c1f2b"
  line: "#e2e5ee"
  line-dark: "#2b3040"
  line-strong: "#cfd4e2"
  line-strong-dark: "#3a4156"
  scrollbar: "#c5cadb"
  scrollbar-dark: "#3a4156"
  results: "#fff"
  results-dark: "#1c1f2b"
  results-hover: "#f5f6fa"
  results-hover-dark: "#262b3b"
  results-selected: "#eef0f9"
  results-selected-dark: "#2f364e"
  results-edge: "#d9ddea"
  results-edge-dark: "#363c4f"
  code: "#191c27"
  code-dark: "#1a1d29"
  code-text: "#eef0f8"
  code-head: "#aeb5cc"
  code-button: "#2c3144"
  code-button-hover: "#3b415a"
  warning: "#8a4b00"
  warning-dark: "#eebd7a"
  warning-soft: "#fdf4e3"
  warning-soft-dark: "#2b2318"
  status-to-do: "#6f6f6f"
  status-to-do-dark: "#a3a7b5"
  status-in-progress: "#1d5ad6"
  status-in-progress-dark: "#8fb2ff"
  status-blocked: "#b00020"
  status-blocked-dark: "#ff9aa5"
  status-review: "#a65a00"
  status-review-dark: "#f0b566"
  status-done: "#12803c"
  status-done-dark: "#6fce8f"
typography:
  display:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 650
    lineHeight: 1.12
    letterSpacing: "-0.028em"
  headline:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 650
    lineHeight: 1.12
    letterSpacing: "-0.028em"
  title:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1.5625rem"
    fontWeight: 620
    lineHeight: 1.25
    letterSpacing: "-0.018em"
  subtitle:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1.09375rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.008em"
  lead:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
  action:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.65
  table:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  nav:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "0.90625rem"
    fontWeight: 400
    lineHeight: 1.4
  small:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "0.84375rem"
    fontWeight: 600
    lineHeight: 1.4
  fine:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.4
  key:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: "1.375rem"
  number:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 620
    lineHeight: 1
    fontFeature: "tnum"
  mono:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "0.84375rem"
    fontWeight: 400
    lineHeight: 1.65
  wordmark:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    letterSpacing: "-0.01em"
rounded:
  key: "5px"
  focus: "6px"
  copy: "7px"
  item: "8px"
  control: "9px"
  picture: "10px"
  box: "12px"
  panel: "14px"
  round: "50%"
spacing:
  header: "3.75rem"
  list: "17rem"
  page: "44rem"
  sections: "12.25rem"
  columns: "4rem"
  measure: "34em"
  section: "3.75rem"
  picture: "1.875rem"
  step: "1.875rem"
  panel: "1.375rem"
  panel-step: "1.25rem"
  after-block: "1.25rem"
  paragraph: "0.75rem"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.ground}"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    padding: "0 0.625rem 0 1rem"
    height: "2.25rem"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
    textColor: "{colors.ground}"
  button-icon:
    textColor: "{colors.muted}"
    rounded: "{rounded.item}"
    size: "2.5rem"
  button-icon-hover:
    backgroundColor: "{colors.hover}"
    textColor: "{colors.ink}"
  button-copy:
    backgroundColor: "{colors.code-button}"
    textColor: "#fff"
    typography: "{typography.fine}"
    rounded: "{rounded.copy}"
    padding: "0.375rem 0.75rem"
    height: "2rem"
  button-copy-hover:
    backgroundColor: "{colors.code-button-hover}"
  search-field:
    backgroundColor: "{colors.field}"
    textColor: "{colors.muted}"
    typography: "{typography.nav}"
    rounded: "{rounded.control}"
    padding: "0 0.5rem 0 0.75rem"
    height: "2.375rem"
    width: "22.5rem"
  search-field-focus:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
  search-key:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.muted}"
    typography: "{typography.key}"
    rounded: "{rounded.key}"
    padding: "0 0.375rem"
  search-results:
    backgroundColor: "{colors.results}"
    typography: "{typography.nav}"
    rounded: "{rounded.box}"
    padding: "0.375rem"
    width: "30rem"
  search-result:
    textColor: "{colors.ink}"
    rounded: "{rounded.item}"
    padding: "0.5625rem 0.75rem"
  search-result-hover:
    backgroundColor: "{colors.results-hover}"
  search-result-selected:
    backgroundColor: "{colors.results-selected}"
  page-link:
    textColor: "{colors.text}"
    typography: "{typography.nav}"
    rounded: "{rounded.item}"
    padding: "0.375rem 0.75rem"
  page-link-sub:
    padding: "0.375rem 0.75rem 0.375rem 1.75rem"
  page-link-hover:
    backgroundColor: "{colors.hover}"
    textColor: "{colors.ink}"
  page-link-current:
    backgroundColor: "{colors.soft}"
    textColor: "{colors.accent}"
  section-link:
    textColor: "{colors.muted}"
    padding: "0.3125rem 0"
  section-link-hover:
    textColor: "{colors.ink}"
  section-link-current:
    textColor: "{colors.accent}"
  picture-panel:
    backgroundColor: "{colors.soft}"
    rounded: "{rounded.panel}"
    padding: "{spacing.panel}"
  picture-panel-step:
    padding: "{spacing.panel-step}"
  picture:
    rounded: "{rounded.picture}"
  step-number:
    backgroundColor: "{colors.soft}"
    textColor: "{colors.accent}"
    typography: "{typography.number}"
    rounded: "{rounded.round}"
    size: "1.875rem"
  names-with-icons:
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.box}"
    padding: "0.75rem 1rem"
  table-header:
    textColor: "{colors.muted}"
    padding: "0 1rem 0.5625rem 0"
  table-cell:
    textColor: "{colors.text}"
    typography: "{typography.table}"
    padding: "0.9375rem 1rem 0.9375rem 0"
  commands:
    backgroundColor: "{colors.code}"
    textColor: "{colors.code-text}"
    typography: "{typography.mono}"
    rounded: "{rounded.box}"
    padding: "0.25rem 1rem 1rem"
  inline-code:
    backgroundColor: "{colors.field}"
    rounded: "{rounded.key}"
    padding: "0.125rem 0.3125rem"
  note:
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.box}"
    padding: "0.875rem 1rem"
  note-warning:
    backgroundColor: "{colors.warning-soft}"
    textColor: "{colors.text}"
---

# Design System: Floqix docs

This records the design of Floqix's documentation as it's built in `src/browser/docs.css`, its one stylesheet. It's a design of its own: the website in `../../site/` has another, in its own `DESIGN.md`, and the app in `../ui/` has its own look, which these pages show only in pictures. How to write a page, take a picture or build the pages is in the `CLAUDE.md` beside this file.

## Overview

**Creative North Star: "The Manual Beside the App"**

Someone opens these pages with the app beside them, to find one thing, do it, and go back to work. So everything is where they'd look for it: every page in a list on the left, the one they're reading in the middle, its sections on the right, and a search in the header. The frame is quiet, made of hairlines, plain grounds and one typeface, so that what stands out is the app itself, in pictures of its own screens. Where a step sends someone to a button, the picture under it shows that button, with a ring around it.

Indigo is the one colour the design has of its own. It says where the reader is, what they can press and what to notice, and a faint tint of it lies behind every picture of the app, so that a light screen stands apart from the page around it in both themes. Any other colour belongs to something the page shows: a warning, the status of a task, the state of a session, the logo.

The tone is calm and exact. Text is 16 pixels with open lines, and stops at about 75 characters. Headings are in the strongest ink and close-set, and what only helps to find the way is smaller and fainter. Nothing moves but the scroll and a short change of colour under the pointer. Light is the default, and the dark theme follows the system until someone switches.

**Key Characteristics:**
- Three columns in their usual places: every page, this page, its sections.
- The app's own screens, light in both themes, each on a Pale Indigo panel, with one ring around what a step is about.
- One typeface, Geist, from 400 to 650 in weight. Geist Mono only for what's typed and for names on a machine.
- One accent, indigo, for where the reader is, what they can press and what to notice.
- Every colour in two values, one for each theme.
- Flat: hairlines and faint grounds, with one shadow, under what the search finds.
- A page's content folds by the page's own width, not the window's.

## Colors

One indigo and its tints, on cool neutrals that lean towards it. Everything else is borrowed from what the page shows.

Each colour has a value for each theme, kept as a pair: the plain name in the frontmatter is the light theme's, and the same name with `-dark` after it the dark theme's. In the stylesheet, a pair is one `light-dark()`, most of them in a custom property. A component names the light one here, and takes its `-dark` twin in the dark theme. Light is the default. The dark theme follows the system until someone presses the theme switch, which keeps the theme they chose, or follows the system again when that's the system's own. In the lists below, the light value comes first, then the dark.

### Primary
- **Indigo** (#37489b, #aab7f3): links, the page and the section someone is on, a step's number, the icons of a note and of what someone needs, the ground of the one filled button, the caret, and the outline of what has the keyboard's focus. In the dark theme it's a light periwinkle, and the words on the button are dark.
- **Indigo, pointed at** (#2a3570, #c8d1fb): the filled button under the pointer, darker in the light theme and lighter in the dark.
- **Pale Indigo** (#eef0f9, #1e2231): the panel behind each picture of the app, the page someone is on in the list, and the circle behind a step's number.
- **Bullet Indigo** (#838fc9, #6c79b8): a bullet, the chevron after a link on the home page, and the line under a heading that's pointed at. It has 3.1:1 on white, so it's for marks, never for words.
- **Selection Indigo** (#d5dbf5, #3b4778): the ground of selected text, whose words keep their own colour.

### Neutral
- **Ground** (#fff, #12141c): the page, the header and the list of pages, and the words on the filled button.
- **Ink** (#191c27, #e8eaf2): headings, paragraphs, steps, and anything in bold.
- **Text** (#3d4252, #c3c8d7): what explains the words in Ink: the lead, what a name or a setting means, the cells of a table, bulleted lists, notes, and the links in the list of pages.
- **Muted** (#585d6e, #9ba1b4): what helps to find the way, or can wait: breadcrumbs, the page's sections, column headers, where a setting is, the line under a link on the home page, the footer, and the search field before anyone types.
- **Hover** (#f5f6fa, #1a1d29): the ground of a page in the list or of an icon button under the pointer. On a narrow screen it's also the panel that holds the page's sections.
- **Field** (#f3f4f8, #1c1f2b): the search field, and inline code.
- **Hairline** (#e2e5ee, #2b3040): every line that divides, and the border of a box.
- **Strong Hairline** (#cfd4e2, #3a4156): the line under a table's column headers, and nothing else.
- **Scrollbar** (#c5cadb, #3a4156): the thumb, on a see-through track.

### What the search finds
It lies over the page. In the light theme its grounds are the page's own, and in the dark theme each is a step lighter, as a shadow hardly shows there.
- **Results Ground** (#fff, #1c1f2b): the box.
- **Results Hover** (#f5f6fa, #262b3b): a result under the pointer.
- **Results Selected** (#eef0f9, #2f364e): the result that Enter opens.
- **Results Edge** (#d9ddea, #363c4f): the 1px line around the box.

### Commands
A block of commands is dark in both themes, so that what goes in a terminal is plain at a glance. Only its ground has two values.
- **Code Ground** (#191c27, #1a1d29): the block.
- **Code Text** (#eef0f8): the commands.
- **Code Head** (#aeb5cc): where to run them, above them.
- **Copy** (#2c3144, #3b415a): the ground of the Copy button, at rest and under the pointer, with white words. In the block, the focus outline and the selection take their dark values in both themes.

### Borrowed
- **Warning Amber** (#8a4b00, #eebd7a): the icon of a warning.
- **Warning Ground** (#fdf4e3, #2b2318): behind a warning.
- **Status Grey** (#6f6f6f, #a3a7b5): a task's No status and To do, a session that waits its turn or has nothing new, and the side panel's tabs. Each has the hue that the app gives it, at a value that reaches 4.5:1 on these grounds.
- **Status Blue** (#1d5ad6, #8fb2ff): In progress, and a session that Claude works in.
- **Status Red** (#b00020, #ff9aa5): Blocked, and a session that stopped on an error.
- **Status Amber** (#a65a00, #f0b566): User input and Review, and a session that needs an answer.
- **Status Green** (#12803c, #6fce8f): Done, and a session with an answer that hasn't been read.
- **Logo Gold** (#c08400, #ffc24b): the leading bird of the logo's mark, with the other two in #5a6bb0 and #2a3570, or #8e9ce6 and #d2d7ee on a dark ground. They're the logo's own, from `../../docs/logo/`, so they aren't in the frontmatter.

### Named Rules
**The Indigo Points Rule.** Indigo marks where the reader is, what they can press, or what to notice. It never colours a heading, fills more than one button, or decorates.

**The Two Values Rule.** Every colour has a value for each theme, set side by side, and words reach at least 4.5:1 on the ground they rest on in both. Only the app's pictures and the inside of a block of commands look the same in the two.

**The Borrowed Colour Rule.** A colour outside the indigo family belongs to something the page shows: amber to a warning, the five status colours to the app's tasks and sessions, gold to the logo. Never use one for anything else, and never give a feature, a section or a page a colour of its own.

## Typography

**Display Font:** Geist (with system-ui, sans-serif)
**Body Font:** Geist (with system-ui, sans-serif)
**Label/Mono Font:** Geist Mono (with ui-monospace, monospace)

**Character:** One family does everything, and size and weight tell its parts apart: close-set headings, a little under bold, over regular text with open lines. It's the app's own typeface, so a name looks the same in a sentence as in the picture under it.

### Hierarchy
Sizes are in rem in the stylesheet, and here in pixels at the browser's usual 16.

- **Display** (650, 48px, 1.12, -0.028em): the home page's title alone. 38px below 992px.
- **Headline** (650, 40px, 1.12, -0.028em): a page's title. 32px below 992px.
- **Title** (620, 25px, 1.25, -0.018em): a section's heading. 23px below 992px.
- **Subtitle** (600, 17.5px, 1.35, -0.008em): a step, or a part of a section. A step's is on a 30px line, as high as the number beside it.
- **Lead** (400, 19px, 1.55): the paragraph under a title, in Text. 18px below 992px.
- **Body** (400, 16px, 1.65): all that's read through: paragraphs, steps, lists, notes, what a name means.
- **Action** (600, 16px): the filled button, and the title of each page on the home page. Previous and Next are 600 at 1.4.
- **Table** (400, 15px, 1.5, tabular figures): a table's cells. The line under a title on the home page has the same size and height, the links to sub pages there 1.6, and the small print there 1.55, all without the tabular figures.
- **Nav** (400, 14.5px, 1.4): the list of pages, the header's links, and the search with what it finds. 550 for the page someone is on and for a result's title.
- **Small** (400, 14px, 1.65): breadcrumbs and the footer. The page's sections are this size at 1.4, and 550 for the one being read.
- **Label** (600, 13.5px, 1.4): a group's name in the list of pages, and "On this page". In Muted, a column header is this size at 550, and where a setting is at 400 and 1.45.
- **Fine** (400, 13px, 1.4): the page that a result is on, and its line of text. Where commands run and Copy are this size too.
- **Key** (500, 12px, 22px line): the shortcut in the search field.
- **Number** (620, 15px, 1): a step's number, with tabular figures.
- **Mono** (400, 13.5px, 1.65): a block of commands. Inline code is 0.9em of the text around it. In both, a word with a hyphen in it stays on one line.
- **Wordmark** (600, 17px, -0.01em): "Floqix" beside the logo's mark, then "Docs" in Muted at 400.

Headings share their words out evenly over their lines, and paragraphs keep a lone word off the last one.

### Named Rules
**The Larger Is Tighter Rule.** The larger a heading, the heavier it is and the closer its letters: 600 at -0.008em, 620 at -0.018em, 650 at -0.028em.

**The Bold Is a Name Rule.** Bold (600, in Ink) is for what the app calls something, such as a button, a menu, a setting or a status, and for the words that head an item of a list or a row of a table. Never use it for stress in a sentence.

**The Typed Words Rule.** Geist Mono is for what someone types and for what a machine calls something: a command, a path, a file, a variable, a user. A key on the keyboard, such as Ctrl K, is in Geist, and so is every label.

## Layout

A header that stays in view, and under it three columns: every page, this page, its sections. The frame goes by the window's width. What's inside a page goes by the page's own, as the list of pages takes some of the window's width, or none.

- **Header:** 60px high, with a hairline under it and 24px at each side. The logo is at the left, the search in the middle, up to 360px wide, and the links to the rest of Floqix and the theme switch at the right. The two sides share what's left equally, so the search is in the middle of the window. A heading that a link goes to stops 24px under the header.
- **List of pages:** 272px wide, with a hairline at its right. It stays in view and scrolls by itself, with 28px above it, 16px at its sides and 24px between its groups. Where the window is too short for all of it, it starts out scrolled to the page that someone is on.
- **Page:** up to 704px wide, then a gap of 64px, then its sections in 196px, which stay in view too. Page and sections are centred together in what the list leaves, with 40px above, 48px at the sides and 64px below.
- **Home page:** up to 1120px wide with 52px above and 56px at each side, and no sections beside it. The lead is beside a window of the app, in up to 580px. Under them come Get started and In the app, one under the other, each with its pages in two columns.
- **Rhythm:** 60px above a section's heading and 14px under it, with 44px above a page's first. 32px and 6px for a smaller heading. 12px between paragraphs. Under a paragraph, commands and what someone needs come after 16px, names after 18px, a table after 20px, a note and the steps after 24px, and a picture after 30px. 20px from any of those blocks to the text after it, 30px between steps, and 72px above the footer.

By the window's width:
- **Below 1220px (76.25rem):** the page's sections move into it, between the lead and the text, as a panel on Hover with 12px corners, and their links turn Indigo, at 15px.
- **Below 992px (62rem):** one column. A menu button in the header opens the list of pages over the page, with the header's links and the theme switch at its foot, and 9px rather than 6px above and below each page's name. The search moves to the right, and its text is 16px, as iOS zooms in on a field with smaller text. The page has 28px above (32px on the home page), 20px at the sides and 48px below, sections are 48px apart, titles and the lead step down, and a step's picture and commands start at the page's edge, under its number.
- **600px (37.5rem) and below:** a picture that's wider than a phone gives way to one for narrow screens, and what the search finds takes the window's width, 12px from each side.
- **Below 384px (24rem):** "Docs" leaves the header, and the logo and "Floqix" stay.

By the room a page has:
- **Under 576px (36rem):** each row of a table is a block, with every cell after its column's header, and each name is above what it means.
- **On the home page:** from 480px (30rem), the pages of each section are in two columns, 40px apart. From 864px (54rem), the app's window is beside the lead.

### Named Rules
**The Room It Has Rule.** The frame answers to the window, and what's inside a page to the page's own width, through container queries. A table never asks how wide the window is.

**The One Measure Rule.** Text stops at 34em, about 75 characters, wherever it is. Pictures, tables and blocks of commands take the whole column.

## Elevation & Depth

The page is flat. Hairlines divide it, and faint grounds set apart what isn't its running text: a picture of the app, the page someone is on, a field. Only what the search finds lies over a page that's still in view, so only that casts a shadow. The header is on the page's own ground, with a hairline between it and what scrolls under it.

### Shadow Vocabulary
- **Results** (`box-shadow: 0 0 0 1px #d9ddea, 0 18px 40px -14px rgb(25 28 39 / .35)`): what the search finds, with an edge and a soft drop. In the dark theme it's `0 0 0 1px #363c4f, 0 18px 40px -14px rgb(0 0 0 / .8)`.
- **Picture edge** (`box-shadow: 0 0 0 1px rgb(25 28 39 / .11)`): around each picture of the app, to end its light ground. In the dark theme it's `0 0 0 1px rgb(255 255 255 / .14)`.
- **Field focus** (`box-shadow: 0 0 0 2px #37489b`): the search field while it's in use, with #aab7f3 in the dark theme.
- **Key edge** (`box-shadow: 0 0 0 1px #e2e5ee`): around the shortcut in the search field, with #2b3040 in the dark theme.
- **Ring** (`box-shadow: 0 0 0 2.5px #37489b, 0 0 0 5px rgb(55 72 155 / .2)`): around what a step is about. What takes the pictures draws it into them, in `../../e2e/lib/app/pageScreenshots.ts`, so it's the same in both themes. The paler band outside it keeps it from being taken for a line of the app's own.

### Named Rules
**The One Shadow Rule.** Only what the search finds casts a shadow. Every other `box-shadow` is a line without blur: an edge, a focus or the ring. Set anything else apart with a hairline or a faint ground.

## Shapes

Soft corners that grow with what they're on, lines of 1px, and circles for numbers and bullets.

- **Corners:** 5px on inline code and keys; 7px on Copy; 8px on a page in the list, a result and an icon button; 9px on the search field and the filled button; 10px on a picture; 12px on a box, which is what the search finds, a block of commands, a note, or names with icons; 14px on a picture's panel, and 12px below 992px.
- **Lines:** hairlines of 1px divide the header, the list of pages, the rows of a table or of names, and the footer. A table has none between its columns.
- **Circles:** a step's number (30px) and a bullet (6px).
- **Icons:** line drawings from the app's own set, 20px with a 1.6 stroke and round ends. Most take the colour of the words beside them. Those that mark something have their own: Indigo for a note and what someone needs, a status's own colour, and Bullet Indigo after a link on the home page. They're 18px in the search field and on the home page, 14px between breadcrumbs, and 1.125em in a sentence.

### Named Rules
**The Tighter Inside Rule.** What's inside something else has the smaller corner: a 10px picture in a 14px panel, an 8px result in a 12px box, a 7px Copy in a 12px block, a 5px key in a 9px field.

## Components

### Buttons
Few and plain: one is filled with Indigo, and the rest are quiet until someone points at them.
- **Install Floqix:** the filled one, the first thing to do in the home page's Get started. Indigo with Ground words at 600, 9px corners, 36px high, with 16px before the words and 10px after the chevron that follows them. All of its item opens the page, the line under the button too, so pointing anywhere on it changes the button's colour, and the focus outline goes around the whole item.
- **Icon buttons:** the theme switch and, below 992px, the menu. 40px square with 8px corners and a 20px icon, named for screen readers. The theme switch is in Muted and the menu in Ink. Pointed at, they get Hover behind them, and Ink. The theme switch shows a moon in the light theme and a sun in the dark, and the menu shows a cross while the list of pages is open.
- **Copy:** in the head of a block of commands, 32px high with 7px corners and 12px at each side, in white on the block's own grey. Once pressed it says "Copied" for 1.6 seconds, or "Selected" where the browser doesn't let a page copy. Commands with something to fill in have none.

### Search
- **Field:** 38px high with 9px corners, on Field, with an 18px magnifier, "Search the docs" in Muted, and its shortcut at the end, Ctrl K or ⌘K. In use, it's on Ground with a 2px Indigo line around it and an Indigo caret, and the shortcut is gone.
- **Results:** 8px under the field and centred on it, 480px wide and up to 544px high, with 12px corners, 6px inside, an edge and the one shadow. Each has the section's title (550), the page it's on in Muted, and one line of its text, truncated, where the word that was found is in Ink at 650.
- **States:** the first result is selected at once, and the arrow keys move from there. Enter opens the selected one, and Escape closes the box. A result that's pointed at gets Results Hover, and the selected one keeps its own ground. When nothing is found, a line in Muted says so, and links to the guide on GitHub.

### Navigation
- **Header:** the logo's mark (28px wide), "Floqix" and "Docs", then the links in Ink at 14.5px, 20px apart, which turn Indigo when pointed at.
- **List of pages:** each group's name (Label) over its pages (Nav, in Text), each with 6px above and below, 12px at its sides and 8px corners. A page's sub pages are right under it, 16px further in. Pointed at, a page gets Hover and Ink. The one someone is on has Pale Indigo behind it and is in Indigo at 550.
- **On this page:** the page's sections in Muted, with 5px above and below each, and Ink when pointed at. The one being read is in Indigo at 550: the last whose heading has come up to 30% of the window's height.
- **Breadcrumbs:** over a page's title, in Muted: Docs, which links home and turns Indigo when pointed at, a 14px chevron, and what the page is under: the name of its group, or a link like the first to the page that it's a sub page of.
- **Previous and Next:** under a page, below a hairline, at the left and the right: the word in Muted, and the other page's title under it in Ink at 600, which turns Indigo when pointed at.
- **Footer:** at 14px in Muted: when the page last changed and a link to edit it, then a hairline and the small print.
- **Skip link:** Ink with Ground words and 8px corners, out of sight until the keyboard reaches it.

### Pictures of the app
What there is to look at on a page, and the only images.
- **Panel:** Pale Indigo with 14px corners, across the whole column however small the picture, with 22px around the picture, or 20px under a step. The picture is in its middle, at its real size where the page has room for it, and never larger.
- **Picture:** 10px corners and the picture edge. It's light in the dark theme too, as the app is.
- **Ring:** one, with 11px corners, around what the step is about: 3px from a button, 6px from a field, whose label is at its edge, and right at an item of a menu. A picture of what a screen has on it has none.
- **Narrow screens:** below 992px the panel has 14px around the picture, or 12px under a step, and 12px corners.
- **On the home page:** the app's window runs off its panel, which has 24px above and before it and nothing at the other two sides, and cuts it off just past the chat, 648 pixels along its 688. At 600px and below, the panel shows the foot of the picture for narrow screens instead, where Claude asks a question, with 14px beside and under it and 9px corners at the bottom. That part keeps its proportions (864 by 570), so the cut is in the same place at every width. Between the two, where the window is under the lead, all of it is in the panel.

### Steps
- **Style:** 30px apart. Each has its number in a 30px circle of Pale Indigo, in Indigo, and 48px in, on the same line, its heading (Subtitle). What to do is right under the heading, and the picture or the commands 16px below that. Below 992px the words start 44px in.
- **What someone needs:** before a guide's first step, a plain list with 10px between its items. Each has a check in Indigo (20px, with a 1.9 stroke), then 12px further its name in bold and why. It has no box and no ground.

### Names and what they mean
- **Plain:** the parts of a screen. The name is in bold in a column of 184px, and 20px further what it means, in Text. 12px above and below, and a hairline between two rows.
- **With icons:** the statuses of a task, the states of a session and the side panel's tabs, in a box with a hairline border and 12px corners, and 16px inside at its sides. The icon (20px, with a 1.7 stroke, in its own colour) and the name share a column of 148px.

### Tables
Settings, with the choices each has, and anything else in rows and columns.
- **Style:** as wide as the page, with no ground. Column headers in Muted (13.5px, 550) are over a Strong Hairline, and a hairline is under every row. Cells are in Text, with 15px above and below them and 16px between columns.
- **First column:** 27% of the width. In a table of settings it's 44%, for the setting's name in bold, what it does under that, and where it is in Muted (13.5px).
- **Without room:** each row is a block with 16px above and below it. Every cell starts with its column's header and a colon, in Muted.

### Commands
- **Style:** Code Ground with 12px corners. In the head are where to run them (13px, Code Head) at the left and Copy at the right. The commands under it (Mono, Code Text) have 16px at the sides and below, and wrap rather than scroll.

### Notes
- **Note:** what's easy to miss. A hairline border, 12px corners, 14px above and below and 16px at the sides, an icon in Indigo, and the words in Text.
- **Warning:** what can be lost. The same, on Warning Ground instead of a border, with its icon in Warning Amber. The words stay in Text.

### Links and lists
- **In a sentence:** Indigo, with a 1px underline 3px below the words, which is 2px when pointed at.
- **A heading:** it links to itself, and shows it only when pointed at, with a 1px underline in Bullet Indigo.
- **On the home page:** the page's title in Ink with a chevron after it in Bullet Indigo (18px), and under it a line in Muted that says what the page is for. All of it opens the page, and the title turns Indigo wherever it's pointed at. Under that line are its sub pages, if it has any: their names in Indigo at 15px, 18px apart, on as many lines as they take, each with a 1px underline when pointed at.
- **Inline code:** on Field, with 5px corners, 2px above and below and 5px at its sides.
- **Bulleted lists:** in Text, 8px apart and 28px in, with a 6px bullet in Bullet Indigo.

### States and motion
- **Motion:** colours, and the line around the search field, change over .15s, and a link to a section scrolls there smoothly. With reduced motion, neither does.
- **Focus:** one outline for everything, 2px of Indigo and 2px out, with 6px corners on what has none of its own.
- **High contrast:** where the system sets the colours, what only a ground or a shadow set apart gets a 1px line: the search field and its results, commands, notes, pictures, and the filled button. The result that's selected, the page someone is on and the field in use get a 2px outline.
- **Without a script:** the search, the theme switch and Copy aren't there, as they'd do nothing. The rest of the page is the same.

## Do's and Don'ts

### Do:
- **Do** give every colour a value for each theme, and check that words reach 4.5:1 on their ground in both.
- **Do** keep Indigo for where the reader is, what they can press and what to notice.
- **Do** put each picture of the app on a Pale Indigo panel, with 10px corners and a 1px edge, at its real size where the page has room for it, and light in both themes.
- **Do** draw one ring around what a step is about, 2.5px of #37489b with a paler 2.5px outside it, and none in a picture of what a screen has on it.
- **Do** stop text at 34em, and let pictures, tables and commands take the whole column.
- **Do** let what's inside a page fold by the page's own width, so that a table reads as well beside the list of pages as on a phone.
- **Do** put what the app calls something in bold, as the app spells it.
- **Do** keep the 2px focus outline on everything someone can press, around the whole item where all of it is a link.
- **Do** keep a page whole without its script, and leave out only what needs one.

### Don't:
- **Don't** give a feature, a section or a page a colour or a shape of its own.
- **Don't** put a number, an arrow or a second ring on a picture of the app.
- **Don't** put what someone needs in a coloured box, or a note on a tinted ground. Only a warning has one.
- **Don't** put pages or features in cards, or an icon over each. A title, a line under it and a chevron are enough.
- **Don't** put a label over a heading. The breadcrumbs over a page's title are the way back, and nothing else goes there.
- **Don't** fill a second button with Indigo.
- **Don't** give anything but what the search finds a shadow.
- **Don't** set a key, a label or a heading in Geist Mono.
- **Don't** darken, tint, redraw or enlarge the app's pictures.
- **Don't** animate anything but a short change of colour, or of the line around a field. Nothing slides, fades in or moves by itself.
- **Don't** show an Anthropic or Claude logo, mark or look.
