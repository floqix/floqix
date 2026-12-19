---
name: Floqix
description: "Claude Code, side by side: one field of light where every session is a ribbon, and the one that needs you turns gold."
colors:
  void: "#060918"
  ind-1: "#2A3570"
  ind-2: "#3A4890"
  ind-3: "#5A6BB0"
  peri: "#8E9CE6"
  btn: "#34418A"
  btn-edge: "#7F8EE0"
  gold: "#FFC24B"
  rose: "#E79CA4"
  mist: "#D2D7EE"
  paper: "#F3F4FA"
  body: "#C3CAEB"
  soft: "#AEB8E6"
  dim: "#9CA6D6"
  line: "rgb(142 156 230 / .22)"
  app-surface: "#F5F5F5"
typography:
  display:
    fontFamily: "Sofia Sans Extra Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(60px, 8.6vw, 124px)"
    fontWeight: 300
    lineHeight: 0.86
    letterSpacing: "-0.005em"
  headline:
    fontFamily: "Sofia Sans Extra Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(52px, 6.1vw, 88px)"
    fontWeight: 300
    lineHeight: 0.88
    letterSpacing: "-0.005em"
  title:
    fontFamily: "Sofia Sans Extra Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(30px, 2.8vw, 40px)"
    fontWeight: 400
    lineHeight: 0.95
    letterSpacing: "0.01em"
  numeral:
    fontFamily: "Sofia Sans Extra Condensed, Arial Narrow, sans-serif"
    fontSize: "40px"
    fontWeight: 300
    lineHeight: 1
    fontFeature: '"tnum"'
  lead:
    fontFamily: "Sofia Sans, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.6
  body:
    fontFamily: "Sofia Sans, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  small:
    fontFamily: "Sofia Sans, system-ui, sans-serif"
    fontSize: "13.5px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Sofia Sans, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0.22em"
  nav:
    fontFamily: "Sofia Sans, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0.26em"
  button:
    fontFamily: "Sofia Sans, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.17em"
  wordmark:
    fontFamily: "Sofia Sans, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0.42em"
  mono:
    fontFamily: "Martian Mono, ui-monospace, Cascadia Mono, Menlo, monospace"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.75
rounded:
  control: "4px"
  well: "6px"
  window: "10px"
  dialog: "11px"
  round: "50%"
spacing:
  gutter: "clamp(20px, 6.7vw, 96px)"
  split: "80px"
components:
  button-primary:
    backgroundColor: "{colors.btn}"
    textColor: "{colors.paper}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0 18px"
    height: "54px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.gold}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0 18px"
    height: "54px"
  button-ghost-hover:
    backgroundColor: "rgb(255 194 75 / .08)"
  download-file:
    backgroundColor: "transparent"
    textColor: "{colors.paper}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0 20px"
    height: "56px"
  download-file-main:
    backgroundColor: "{colors.btn}"
    textColor: "{colors.paper}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0 20px"
    height: "56px"
  nav-link:
    textColor: "{colors.mist}"
    typography: "{typography.nav}"
  nav-link-hover:
    textColor: "{colors.gold}"
  nav-round:
    textColor: "{colors.mist}"
    rounded: "{rounded.round}"
    size: "46px"
  session-label:
    textColor: "{colors.mist}"
    typography: "{typography.label}"
  status-line:
    textColor: "{colors.soft}"
    typography: "{typography.label}"
  screenshot:
    backgroundColor: "{colors.app-surface}"
    rounded: "{rounded.window}"
  screenshot-dialog:
    backgroundColor: "{colors.app-surface}"
    rounded: "{rounded.dialog}"
  time-marker:
    textColor: "{colors.soft}"
    typography: "{typography.numeral}"
  time-marker-asking:
    textColor: "{colors.gold}"
  code-well:
    backgroundColor: "rgb(3 5 16 / .7)"
    textColor: "{colors.mist}"
    typography: "{typography.mono}"
    rounded: "{rounded.well}"
    padding: "22px 26px"
---

# Design System: Floqix

This records the Floqix website (`site/`), built in the Shader portal world (catalog `webgl-shader-portal`) in the Indigo dusk palette. The desktop app in `ui/` keeps its own light look, and the site shows it only through the app's real screenshots.

## Overview

**Creative North Star: "The Dusk Field"**

The page is one living field of light on an indigo void. Every Claude Code session is a ribbon of particles, labelled with its session and its current step; the one that needs you turns gold while the real app, on screen from the first frame, shows its question. The field is not atmosphere around the product but a picture of it: one ribbon per session, laid out around the app window and following it at every width. Type sits directly on the field, never in boxes.

The voice is dark, quiet and exact. Density is low and the contrast steep: giant light capitals against small calm text, long dark intervals, hairlines in place of panels. Colour is almost all one indigo family from void to paper; gold is held for the one thing that concerns the visitor, and rose exists only as light inside the warm ribbon. The only light surfaces on the page are the app's own screens, shown as real crops at one scale.

Motion is one authored moment, the hero's loop: a session stops to ask, Allow once lights, the field cools. Everything else holds still or drifts slowly. The direction refused the category default for developer tools, a centred headline over a product screenshot on a flat dark gradient followed by a row of icon feature cards, and nothing here should drift back toward it.

**Key Characteristics:**
- One WebGL field of particle ribbons owns the hero, one ribbon per session, laid out in units of the app window.
- The real app window is on screen from the first frame; every other screen is a real crop at one scale.
- One cool indigo family from Void to Paper; gold only for you; rose only in the light.
- Giant extra-condensed capitals over small Sofia Sans text, with tiny tracked labels at the margins.
- No cards: hairlines and space divide everything.
- Fine film grain over the whole page, tuned so the void stays the void.

## Colors

One cool indigo family, hue 272 to 279, runs from the void to paper and carries everything; gold is the only accent a surface may wear, and rose exists only as light.

### Primary
- **Deep Ribbon Indigo** (#2A3570): the darkest light in the field, where every cool ribbon's brightness starts; the download section's dusk glow (at 42%); the favicon's tile.
- **Ribbon Indigo** (#3A4890): the body of the ribbons; the scrollbar thumb.
- **Dusk Blue** (#5A6BB0): the ribbons' middle light; the scrollbar thumb in Firefox.
- **Periwinkle** (#8E9CE6): the ribbons' bright edge and a working session's dot. Every hairline, frame ring and link underline is this hue at partial opacity.
- **Action Indigo** (#34418A): the fill of the primary action (the hero's Download runs a vertical gradient around it, #3E4C9E to #313E85) and of each system's main installer.
- **Action Edge** (#7F8EE0): the 1px edge of every filled indigo action.

### Secondary
- **Waiting Gold** (#FFC24B): what concerns the visitor. A session waiting for you: the warm ribbon's middle, its dot and its "Waiting for you", the point, ring and lead line under the window, the window's ring and underglow while it asks, Allow once lighting up, the 9:14 moment on the spine and its time, the outline of the question's screenshot. And the visitor's own hand: every hover, the focus ring, text selection, the caret, the skip link. Its one resting use outside those is the outline and label of the secondary action, Source on GitHub.

### Tertiary
- **Ember Rose** (#E79CA4): light only. It colours the two ends of the warm ribbon's stretch, where gold fades back into indigo, and nothing else: no CSS fill, border or text uses it.

### Neutral
- **Void** (#060918): the ground of the whole page, behind the field and every section; the halo that keeps words legible on the field; text on gold.
- **Mist** (#D2D7EE): display and section capitals, nav links, session labels, the code well's text.
- **Paper** (#F3F4FA): the brightest text: the page's base colour, action labels, the questions; the field's hottest particles.
- **Body** (#C3CAEB): running paragraphs: the hero's subcopy, intros, the moments, the answers.
- **Soft** (#AEB8E6): quieter text: a session's step, the status line, the times, the facts, release metadata, file types, the header's descriptor.
- **Dim** (#9CA6D6): the smallest print: the version line under the hero's actions, the morning's footnote.
- **Hairline** (rgb(142 156 230 / .22)): every divider, and the code well's ring.
- **App Surface** (#F5F5F5): only behind the app's own screenshots, matching the app's background so a frame never flashes dark while its image loads. Never a page surface.

### The field's light
Each particle's brightness runs through a ramp built from these colours. Cool ribbons go Deep Ribbon Indigo, Ribbon Indigo, Dusk Blue, Periwinkle, Mist, Paper. The warm stretch of the asking ribbon mixes a rose ramp (#4A2440, #8E4F66, #C9808E, Ember Rose, #F6C9C9, #FFF1EC) at its ends with a gold ramp (#5A3A2A, #B9707F, Ember Rose, Waiting Gold, #FFE3A6, #FFF8EA) toward its middle. Particles blend additively, so where ribbons cross they brighten rather than cover each other. A working session's ribbon carries a pulse of light along it; an answered one is dimmer and still; the asking one stops pulsing as it turns gold.

### Named Rules
**The Gold Means You Rule.** Gold marks only what concerns the visitor: a session waiting for them, and their own hand (hover, focus, selection, caret). The secondary action's outline is the one resting exception. Never use gold for decoration, headings, section accents or data.

**The Rose Is Light Rule.** Ember Rose appears only inside the warm ribbon, as light. It never fills, borders or colours text.

**The One Family Rule.** Every neutral on the page, grounds, text and lines alike, is tinted from the indigo family; there is no neutral grey. The only greys are the app's own, in and behind its screenshots.

## Typography

**Display Font:** Sofia Sans Extra Condensed (with Arial Narrow, sans-serif)
**Body Font:** Sofia Sans (with system-ui, sans-serif)
**Label/Mono Font:** Martian Mono (with ui-monospace, Cascadia Mono, Menlo, monospace), for paths, commands and file types only

**Character:** One family in two widths. A tall, light, extra-condensed capital names things, set huge and tight; the plain humanist Sofia Sans explains them. The contrast is all scale, width and weight, never a change of style.

### Hierarchy
- **Display** (300, clamp(60px, 8.6vw, 124px), 0.86, -0.005em, uppercase): the hero's headline only, in Mist. Two short lines at most: giant condensed capitals only work with a short headline.
- **Headline** (300, clamp(52px, 6.1vw, 88px), 0.88, -0.005em, uppercase): section titles, in Mist.
- **Title** (400, clamp(30px, 2.8vw, 40px), 0.95, 0.01em, uppercase): the moments' titles and sub-section titles. The facts' titles sit at a fixed 32px/1. Names keep their own case: the systems' names (Windows, macOS, Linux) drop the capitals and the tracking.
- **Numeral** (300, 40px, 1, tabular figures): the morning's times, in Soft, or gold for the moment that asks; 34px on narrow screens.
- **Lead** (400, 17px, 1.6): the paragraph under a display or section title, in Body; the hero's runs at 1.55 and 28em wide, the others at 34em.
- **Body** (400, 16px, 1.5): the base. The moments and the answers read at 16.5px/1.6, the answers no wider than 40em.
- **Small** (400, 13.5px, 1.5): the version line, the morning's footnote, the footer's disclaimer; the installer notes run at 14.5px/1.55.
- **Label** (500, 11px, 1, 0.22em, uppercase): the words at the margins of the field: session names and the status line. The header's descriptor and release metadata track wider, at 0.26em. A session's current step sits under its name in sentence case (400, 13.5px, Soft).
- **Nav** (500, 12px, 1, 0.26em, uppercase): header links; the footer's run at 11.5px and 0.24em.
- **Button** (600, 12px, 1, 0.17em, uppercase): every action's label.
- **Wordmark** (500, 19px, 1, 0.42em): FLOQIX, set in type (no logo exists); 17px in the footer.
- **Mono** (400, 14px, 1.75): the run-from-source commands. Inline code is 0.86em of its line with ligatures off; file types on download links are 13px.

### Named Rules
**The Two Widths Rule.** Names and titles are extra-condensed capitals; sentences are Sofia Sans. A question is a sentence, so the FAQ sets its questions in Sofia Sans (500, 19px, Paper). Never set a paragraph in the condensed face.

**The Margin Label Rule.** Tiny tracked capitals live at the margins: the header, the ribbons' labels, the status line, release metadata under a heading. Never put one above a heading as an eyebrow; the heading carries itself.

**The Literal Mono Rule.** Martian Mono sets only what a developer would type or find in a file name: paths, commands, file types. Never a label, a heading or a mood.

## Layout

The page is a single column of full-width sections on the void, content held to 1440px and inset by the gutter (clamp(20px, 6.7vw, 96px)). Sections sit 120px or more apart.

- **Hero:** the header lies over the field rather than above it. Below it, two columns aligned to the top: the copy (up to 552px) and the real app window in the rest, about half the width. The hero keeps 158px above its content, to clear the header, and 240px below, for the ribbons sweeping under the window and the status line at the bottom left.
- **The field's geometry:** ribbons are placed in units of the app window (0 to 1 across it and down it), and their widths scale with the window (drawn for a 760px window). Below 900px the field switches to its narrow set, with one ribbon placed in units of the headline instead. The labels, the ring and the lead line sit in percentages of the window too, so the whole composition follows the window at every width.
- **The morning's timeline:** each moment is a row of time (96px, right-aligned), text (up to 340px) and screenshot (the rest), with 48px between columns and 104px between moments; the spine runs down at 118px.
- **The split:** a heading on the left (460px) and its content on the right, 80px apart: the downloads' head, run-from-source, the questions.
- **Hairline columns:** three equal columns divided by hairlines, for the facts (48px either side of a divider) and for the systems (40px).
- **1180px:** the header drops its descriptor and rule; the hero's copy narrows to 440px; the two side labels on the field go; the timeline tightens to 80px and 300px columns with 40px gaps.
- **900px:** one column. The nav keeps only its round download button; the window moves under the copy and the asking session's label under the window; the status line keeps only the working count and the answered or waiting one; the timeline stacks beside a spine 10px in; screenshots switch to tighter cuts at the same scale; the facts, the systems and the splits stack.
- **560px:** the hero's two actions stack full width, label at the left and arrow at the right.

## Elevation & Depth

Depth comes from light, not from stacked panels. The page is flat void; the hero lifts it with a dusk glow, two radial gradients (rgb(46 58 124 / .62) toward the window, rgb(26 32 76 / .5) at the top left) that the field's shader paints again under its particles, and the download section repeats it with Deep Ribbon Indigo at 42%. Scrims keep the field off the words: a 150px fade from 82% void under the header, a 110px fade into the void at the hero's foot, and inside the shader a darkening under the header, under each label's words (never its dot) and under the status line.

Grain comes in two layers. In the hero the shader adds fine film grain to its ground, a new frame 24 times a second. Over the whole page a fixed SVG fractal noise, desaturated and remapped to centre on mid-grey in sRGB, blends as an overlay: it textures without lifting, and the void stays #060918.

Only the app's own surfaces cast shadows: a 1px periwinkle ring, a short contact shadow and a long soft drop.

### Shadow Vocabulary
- **Window** (`box-shadow: 0 0 0 1px rgb(142 156 230 / .38), 0 4px 10px rgb(3 5 16 / .5), 0 40px 90px -24px rgb(3 5 16 / .95)`): the hero's app window at rest.
- **Window, asking** (`box-shadow: 0 0 0 1px rgb(255 194 75 / .7), 0 4px 10px rgb(3 5 16 / .5), 0 36px 70px -20px rgb(255 194 75 / .32)`): the window while a session waits; the ring turns gold and the long drop becomes a gold underglow, over .8s.
- **Screenshot** (`box-shadow: 0 0 0 1px rgb(142 156 230 / .3), 0 3px 8px rgb(3 5 16 / .5), 0 34px 70px -24px rgb(3 5 16 / .95)`): every crop in the morning.
- **Screenshot, asking** (`outline: 1px solid rgb(255 194 75 / .7); box-shadow: 0 3px 8px rgb(3 5 16 / .5), 0 34px 70px -24px rgb(0 0 0 / .8)`): the question's crop.
- **Primary action** (`box-shadow: inset 0 1px 0 rgb(255 255 255 / .1), 0 16px 32px -14px rgb(0 0 0 / .6)`): a lit top edge and a soft drop under the hero's Download.
- **Word halo** (`text-shadow: 0 0 3px var(--void), 0 0 10px var(--void), 0 0 18px var(--void)`): a scrim of void behind the session labels on the field.

### Named Rules
**The No Boxes Rule.** One field owns the page and type sits on it, never in boxes. Facts, downloads and questions are divided by hairlines and space; no card, panel or tinted container holds content. The only filled surfaces are the app's own screens and the code well, which is recessed, darker than the void, not raised.

**The Emitted Light Rule.** A zero-offset coloured glow belongs only to things that give off light: the particles, the spine and its nodes, a session's dot, the gold point and ring, Allow once lighting up. A surface never glows to look raised; it takes an offset, soft-blurred shadow.

## Shapes

The form language is straight lines and small corners, with circles kept for signals.

- **Lines:** hairlines (1px, Hairline) are the only dividers. The header's rule is a hairline gradient from 35% to 12% periwinkle with a 13px tick at its middle.
- **Corners:** 4px on every action and the skip link; 6px on the code well; the app's own corner on its screens, 10px for the window and its crops and 11px for crops of its dialogs.
- **Circles:** session dots (7px), the spine's nodes (12px), the gold point and its ring under the window, the header's round download button (46px).
- **The press:** a pill shaped to the app's own Allow once button.

### Named Rules
**The Matching Frame Rule.** A frame takes the corner of what it frames: 10px for the app's window and its crops, 11px for its dialogs. Never round a screenshot to a house radius.

## Components

### Buttons
Square, quiet and tracked: the arrow leans forward on hover and the edge turns gold.
- **Shape:** gently squared (4px), 54px tall, 0 18px padding, 12px between the mark, the label and the arrow (18px, drawn at 1.3 stroke, with 8px more space before it).
- **Primary:** Download for your system. Indigo fill (the vertical gradient in the hero; flat Action Indigo elsewhere) with a 1px Action Edge border and a Paper label. The drawn Windows mark (17px) leads it only while it downloads the Windows installer; on macOS and Linux the label names that system and the link goes to its downloads.
- **Ghost:** Source on GitHub. No fill, a 1px gold border at 75%, a gold label; hover fills it with gold at 8%.
- **Hover / Focus:** the primary's border turns gold; the arrow moves 3px right (.4s, house ease); colours change over .3s. Focus is a 1.5px gold outline 4px out.
- **Narrow:** at 560px and below the two stack full width.

### Download links
- **Style:** at least 56px tall, 0 20px padding, 4px corners, a 1px periwinkle border at 40%; the label in Button type, Paper, and the file type at the right in Martian Mono (13px, Soft, its own case).
- **Main installer:** Action Indigo fill with an Action Edge border. Hover turns any border gold.
- **Arrangement:** stacked 10px apart under each system's name, in three hairline columns, with the install note (14.5px, Soft) below.

### Navigation
- **Header:** over the field. The FLOQIX wordmark; the descriptor "For Claude Code" in tracked Soft capitals; the header rule, taking the remaining width; the links in Nav type, Mist, 32px apart; and a 46px round download button (a 1px periwinkle border at 45%, an 18px drawn download glyph at 1.4 stroke). Hover turns a link gold, and the round button's ring with its glyph.
- **Narrow:** at 1180px the descriptor and rule go and the links close to 24px; at 900px only the round button stays.
- **Footer:** on #04060F under a hairline: the wordmark at 17px, tracked links (11.5px, 0.24em) and the disclaimer at the right in small print.
- **Favicon:** the field in miniature: a Deep Ribbon Indigo tile, one Periwinkle ribbon, one gold dot.

### Session labels and the status line
The words on the field, one label per ribbon.
- **Label:** a 7px dot, the session's name in Label type (Mist), and under it the current step in sentence case (13.5px, Soft), cycling through three steps every 12s, 4s each. Paths in a step are Martian Mono.
- **Dots:** working is Periwinkle with a 3px halo at 20%; answered is a hollow 1.5px Soft ring; waiting is gold with a gold halo.
- **Legibility:** the Word halo, and the shader darkens the field under the label's words but not its dot, so the dot still sits in the light.
- **Status line:** at the hero's bottom left, in Label type (Soft, 26px apart): the total, working and answered counts; while a session waits, "1 waiting for you" swaps in, in gold.

### The hero's states
The one authored motion moment, driven by `data-state` on the hero (`done`, `waiting`) and `data-press`.
- **Waiting:** the asking ribbon warms, rose at the ends of its warm stretch and gold in the middle (eased in the shader with a 0.45s time constant); its label's step becomes "Waiting for you" in gold and its dot turns gold; a gold point swells in under the window (.6s) with a ring rippling out from it (2.6s, ease-out, repeating), joined to the window by a gold lead line that grows up from it (.7s); the window crossfades to the asking moment (.7s) and its ring and underglow turn gold (.8s); the status line shows "1 waiting for you".
- **Press:** a gold pill ring with a soft glow lights over Allow once, settling from 1.35x to its size (.4s).
- **Loop:** done for 2.2s on load, then waiting 4.6s, press 1.3s, done 4.6s, and round again; it pauses while the tab is hidden.
- **Reduced motion:** holds on waiting; transitions and animations stop; the field draws one still frame; each label shows its first step.
- **No WebGL:** the hero keeps its CSS ground, the same void and dusk glow, with the window, labels and states intact.

### Screenshot frames
- **Source:** the app's own screens, cut from its real screenshots; `site/images/SOURCES.md` records each crop's box.
- **Style:** 10px corners (11px for a dialog), App Surface behind, the Screenshot shadow; the question's crop takes the gold outline.
- **Scale:** in the morning, every screen shows the app at one scale, 0.46 of its own pixels, set as each figure's width and never wider than its column. At 900px and below, tighter cuts at the same scale keep the app's text readable; the question splits into two cuts with a dashed line (#D5D7DE, the app's own divider) where the rest of the diff is left out.
- **Hero window:** the whole app window, crossfading between two full screens.

### The morning's timeline
- **Spine:** one thin ribbon of light (WebGL, about 7px wide, twisting) down the moments' left, gold over the moment that asks, from its node to the next. Without WebGL, a 2px gradient line with 12px glowing nodes draws the same spine.
- **Moment:** the time (Numeral) at the left of the spine, then the title (Title), the text (16.5px/1.6, Body) and the screenshot.

### Code well
- **Style:** the run-from-source commands in Martian Mono (14px/1.75, Mist), with unselectable Soft prompts; 22px 26px padding, 6px corners, a rgb(3 5 16 / .7) fill, darker than the void, ringed by a hairline.

### Questions
- **Style:** a definition list between hairlines: each question in Sofia Sans (500, 19px/1.35, Paper), its answer at 16.5px/1.6 in Body, no wider than 40em, closed by a hairline.

## Do's and Don'ts

### Do:
- **Do** keep the Void (#060918) the one ground; any texture over it must average out to it, as the grain overlay, centred on mid-grey, does.
- **Do** place the hero's ribbons in units of the app window (and, below 900px, of the headline), so the field follows the window at every width.
- **Do** darken the field under every word on it: the header, each label's words (not its dot), the status line.
- **Do** show the app only through crops of its real screenshots, one scale per section (0.46 in the morning), each crop's box recorded in `site/images/SOURCES.md`.
- **Do** frame every app surface with a 1px periwinkle ring and a long soft drop, at the corner of what it frames.
- **Do** theme the browser's own surfaces from the palette: gold selection with void text, a gold caret, an indigo scrollbar on the void, a 1.5px gold focus outline 4px out.
- **Do** keep one authored motion moment, the hero's loop; ease transforms on cubic-bezier(.16, 1, .3, 1); hold a still frame for reduced motion, and keep the CSS ground when WebGL is missing.

### Don't:
- **Don't** put content in cards, panels or tinted boxes; divide with hairlines and space.
- **Don't** fall back to the category default the direction refused: a centred headline over a product screenshot on a flat dark gradient, then a row of icon feature cards.
- **Don't** use gold for anything but a session waiting for you and the visitor's own hand; the secondary action's outline is the one resting exception.
- **Don't** use Ember Rose anywhere but inside the warm ribbon's light.
- **Don't** put a tracked label above a heading as an eyebrow; tracked capitals live at the margins.
- **Don't** set prose, labels or headings in Martian Mono.
- **Don't** mock up, redraw, recolour or restyle the app's screens.
- **Don't** use any Anthropic or Claude logo, mark or look.
- **Don't** give a surface a zero-offset coloured glow; glow is for what gives off light.
