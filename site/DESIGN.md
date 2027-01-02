---
name: Floqix
description: "Claude Code, in Docker or over SSH: one field of light where every session is a ribbon, and the one that needs you is gold."
colors:
  void: "#060918"
  deep-ribbon-indigo: "#2A3570"
  ribbon-indigo: "#3A4890"
  dusk-blue: "#5A6BB0"
  periwinkle: "#8E9CE6"
  action-indigo: "#34418A"
  action-edge: "#7F8EE0"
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
    backgroundColor: "{colors.action-indigo}"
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
    backgroundColor: "{colors.action-indigo}"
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
  spine-node:
    backgroundColor: "{colors.mist}"
    rounded: "{rounded.round}"
    size: "12px"
  spine-node-asking:
    backgroundColor: "{colors.gold}"
  code-well:
    backgroundColor: "rgb(3 5 16 / .7)"
    textColor: "{colors.mist}"
    typography: "{typography.mono}"
    rounded: "{rounded.well}"
    padding: "22px 26px"
---

# Design System: Floqix

This records the Floqix website, in this folder, built in the Shader portal world (catalog `webgl-shader-portal`) in the Indigo dusk palette. The desktop app in `../app/ui/` keeps its own light look, and the site shows it only through the app's real screenshots.

## Overview

**Creative North Star: "The Dusk Field"**

The page is one living field of light on an indigo void. Every Claude Code session is a ribbon of particles; the one that needs you is gold, its label on the field reads "Waiting for you", and the real app, on screen from the first frame, shows its question. The field is not atmosphere around the product but a picture of it: one ribbon per session, laid out around the app window and following it at every width. Below the hero the same light runs down the page as one thin spine past the app's features. Type sits directly on the field, never in boxes.

The voice is dark, quiet and exact. Density is low and the contrast steep: giant light capitals against small calm text, long dark intervals, hairlines in place of panels. Colour is almost all one indigo family from void to paper; gold is held for the one thing that concerns the visitor, and rose exists only as light inside a warm ribbon. The only light surfaces on the page are the app's own screens, shown as real crops at one scale.

The hero holds one moment still: a session has stopped to ask, and its gold ribbon, its label, the ring under the window and the window itself all say so. The page's one moving thing is the spine of light down the features, twisting slowly as a pulse runs down it; otherwise only hovers move. The direction refused the category default for developer tools, a centred headline over a product screenshot on a flat dark gradient followed by a row of icon feature cards, and nothing here should drift back toward it.

**Key Characteristics:**
- One WebGL field of particle ribbons owns the hero, one ribbon per session, laid out in units of the app window.
- The real app window is on screen from the first frame; every other screen is a real crop at one scale.
- One cool indigo family from Void to Paper; gold only for you; rose only in the light.
- Giant extra-condensed capitals over small Sofia Sans text, with tiny tracked labels at the margins.
- No cards: hairlines and space divide everything.
- Fine film grain over the whole page, tuned so the void stays the void.
- The hero holds still; the only moving light is the spine down the features.

## Colors

One cool indigo family, hue 272 to 279, runs from the void to paper and carries everything; gold is the only accent a surface may wear, and rose exists only as light.

### Primary
- **Deep Ribbon Indigo** (#2A3570): the darkest light in the field, where every cool ribbon's brightness starts; the download section's dusk glow (at 42%); the logo's tile, in the app icon and the favicon.
- **Ribbon Indigo** (#3A4890): the body of the ribbons; the scrollbar thumb.
- **Dusk Blue** (#5A6BB0): the ribbons' middle light; the scrollbar thumb in Firefox.
- **Periwinkle** (#8E9CE6): the ribbons' bright edge and a working session's dot; one of the two birds behind the logo's gold one. Every hairline, frame ring and link underline is this hue at partial opacity.
- **Action Indigo** (#34418A): the fill of the primary action (the hero's Download runs a vertical gradient around it, #3E4C9E to #313E85) and of each system's main installer.
- **Action Edge** (#7F8EE0): the 1px edge of every filled indigo action.

### Secondary
- **Waiting Gold** (#FFC24B): what concerns the visitor. A session waiting for you: the asking ribbon's middle, the label's dot and its "Waiting for you", the point, ring and lead line under the window, the window's ring and underglow, "1 in Docker" in the status line, which is that session, the spine's node and stretch at the feature that asks, the outline of its screenshot. And the visitor's own hand: every hover, the focus ring, text selection, the caret, the skip link. Its resting uses outside those are the outline and label of the secondary action, Source on GitHub, and the logo's lead bird, which is the visitor at the head of their sessions.

### Tertiary
- **Ember Rose** (#E79CA4): light only. It colours the two ends of a ribbon's warm stretch, where gold fades back into indigo: the asking ribbon in the hero, and the spine beside the feature that asks. No CSS fill, border or text uses it.

### Neutral
- **Void** (#060918): the ground of the whole page, behind the field and every section; the halo that keeps words legible on the field; text on gold.
- **Mist** (#D2D7EE): display, section and item capitals, nav links, the label on the field, the spine's nodes, the code well's text; the other bird behind the logo's gold one.
- **Paper** (#F3F4FA): the brightest text: the page's base colour, action labels, the questions; the field's hottest particles.
- **Body** (#C3CAEB): running paragraphs: the hero's subcopy, section intros, the features in What Floqix does, the note beside the downloads, the answers.
- **Soft** (#AEB8E6): quieter text: the status line, the facts, the Also in Floqix list's descriptions, release metadata, file types, install notes, the header's descriptor, the code well's prompts.
- **Dim** (#9CA6D6): the smallest print: the version line under the hero's actions.
- **Hairline** (rgb(142 156 230 / .22)): every divider, and the code well's ring.
- **App Surface** (#F5F5F5): only behind the app's own screenshots, matching the app's background so a frame never flashes dark while its image loads. Never a page surface.

### The field's light
Each particle's brightness runs through a ramp built from these colours. Cool ribbons go Deep Ribbon Indigo, Ribbon Indigo, Dusk Blue, Periwinkle, Mist, Paper. A warm stretch, the whole of the asking ribbon and the spine beside the feature that asks, mixes a rose ramp (#4A2440, #8E4F66, #C9808E, Ember Rose, #F6C9C9, #FFF1EC) at its ends with a gold ramp (#5A3A2A, Ember Rose, Waiting Gold, #FFD173, #FFE3A6, #FFF8EA) toward its middle, gold from mid-brightness up. Particles blend additively, so where ribbons cross they brighten rather than cover each other. The hero's ribbons carry no pulse, which its still frame would hold as a bright patch: the working session's ribbon is the brightest of the cool ones, the one that has answered and the one waiting its turn are dimmer, and the asking one is gold.

### Named Rules
**The Gold Means You Rule.** Gold marks only what concerns the visitor: a session waiting for them, and their own hand (hover, focus, selection, caret). The secondary action's outline and the logo's lead bird, the visitor leading their sessions, are the resting exceptions. Never use gold for decoration, headings, section accents or data.

**The Rose Is Light Rule.** Ember Rose appears only inside a warm ribbon, as light. It never fills, borders or colours text.

**The One Family Rule.** Every neutral on the page, grounds, text and lines alike, is tinted from the indigo family; there is no neutral grey. The only greys are the app's own, in and behind its screenshots, and the one pure white is GitHub's mark, which GitHub's guidelines allow only in white or black.

## Typography

**Display Font:** Sofia Sans Extra Condensed (with Arial Narrow, sans-serif)
**Body Font:** Sofia Sans (with system-ui, sans-serif)
**Label/Mono Font:** Martian Mono (with ui-monospace, Cascadia Mono, Menlo, monospace), for paths, commands and file types only

**Character:** One family in two widths. A tall, light, extra-condensed capital names things, set huge and tight; the plain humanist Sofia Sans explains them. The contrast is all scale, width and weight, never a change of style.

### Hierarchy
- **Display** (300, clamp(60px, 8.6vw, 124px), 0.86, -0.005em, uppercase): the hero's headline only, in Mist. Three short lines at most, so that the download button stays on a laptop's first screen: giant condensed capitals only work with a short headline.
- **Headline** (300, clamp(52px, 6.1vw, 88px), 0.88, -0.005em, uppercase): section titles, in Mist.
- **Title** (400, clamp(30px, 2.8vw, 40px), 0.95, 0.01em, uppercase): the features' titles in What Floqix does, and sub-section titles. Two fixed steps sit below it: the facts' titles at 32px/1 and the Also in Floqix list's names at 26px/1. Names keep their own case: the systems' names (Windows, macOS, Linux) drop the capitals and the tracking.
- **Lead** (400, 17px, 1.6): the paragraph under a display or section title, in Body; the hero's runs at 1.55 and 28em wide, the others at 34em.
- **Body** (400, 16px, 1.5): the base. The features in What Floqix does and the answers read at 16.5px/1.6, the answers no wider than 40em; the Also in Floqix list's descriptions read at 15.5px/1.55.
- **Small** (400, 13.5px, 1.5): the version line and the footer's disclaimer; the install notes run at 14.5px/1.55.
- **Label** (500, 11px, 1, 0.22em, uppercase): the words at the margins of the field: the label on the asking session's ribbon, and the status line. The header's descriptor and release metadata track wider, at 0.26em. The label's state sits under it in sentence case (400, 13.5px, gold).
- **Nav** (500, 12px, 1, 0.26em, uppercase): header links; the footer's run at 11.5px and 0.24em.
- **Button** (600, 12px, 1, 0.17em, uppercase): every action's label.
- **Wordmark** (500, 19px, 1, 0.42em): FLOQIX, set in type after the logo's mark (see Navigation); 17px in the footer.
- **Mono** (400, 14px, 1.75): the run-from-source commands. Inline code is 0.86em of its line with ligatures off; file types on download links are 13px.

### Named Rules
**The Two Widths Rule.** Names and titles are extra-condensed capitals; sentences are Sofia Sans. A question is a sentence, so the FAQ sets its questions in Sofia Sans (500, 19px, Paper). Never set a paragraph in the condensed face.

**The Margin Label Rule.** Tiny tracked capitals live at the margins: the header, the label on the field, the status line, release metadata under a heading. Never put one above a heading as an eyebrow; the heading carries itself.

**The Literal Mono Rule.** Martian Mono sets only what a developer would type or find in a file name: paths, commands, file types. Never a label, a heading or a mood.

## Layout

The page is a single column of full-width sections on the void, content held to 1440px and inset by the gutter (clamp(20px, 6.7vw, 96px)). Below the hero, sections sit 96 to 160px apart.

- **Hero:** the header lies over the field rather than above it. Below it, two columns aligned to the top: the copy (up to 552px) and the real app window in the rest, about half the width. The hero keeps 158px above its content, to clear the header, and 240px below, for the ribbons sweeping under the window and the status line at the bottom left.
- **The field's geometry:** ribbons are placed in units of the app window (0 to 1 across it and down it), and their widths scale with the window (drawn for a 760px window). Below 900px the field switches to its narrow set, with one ribbon placed in units of the headline instead. The label, the ring and the lead line sit in percentages of the window too, so the whole composition follows the window at every width.
- **What Floqix does:** six features down the spine, each a row of text (up to 360px) and the app's screen (the rest), 64px apart, with 104px between features. The rows start 56px in; the spine runs down 10px in, at every width.
- **The split:** a heading on the left (460px) and its content on the right, 80px apart: Also in Floqix, the downloads' head, run-from-source, the questions.
- **Hairline columns:** three equal columns divided by hairlines, for the facts (48px either side of a divider) and for the systems (40px); two equal columns 48px apart, under one hairline, for the Also in Floqix list.
- **1260px:** the header drops its descriptor and rule.
- **1180px:** the header's links close to 20px; the hero's copy narrows to 440px; the features' text narrows to 300px, 44px from its screen; Also in Floqix and run-from-source put their heading above their content, which then takes the full width.
- **950px:** the nav keeps only its round download button.
- **900px:** one column. The window moves under the copy and the label under the window, set left; the status line drops its total, and the space under the window, at least 200px, grows with it, so the line stays under the label; each feature stacks, text over screen, 44px in from the spine; screenshots switch to tighter cuts at the same scale; the facts, the systems, the splits and the Also in Floqix list stack.
- **560px, and 901 to 1180px:** the hero's copy is too narrow for its two actions side by side, so they stack at its full width: the download spread across it with its arrow at the right, the GitHub button centred. A label too long for its button, as the download's is at 320px, wraps onto a second line. At 560px and below, the status line's places sit 18px apart rather than 26px, which fits them on one line down to 360px. Below that, the last goes under the others.

## Elevation & Depth

Depth comes from light, not from stacked panels. The page is flat void; the hero lifts it with a dusk glow, two radial gradients (rgb(46 58 124 / .62) toward the window, rgb(26 32 76 / .5) at the top left) that the field's shader paints again under its particles, and the download section repeats it with Deep Ribbon Indigo at 42%. Scrims keep the field off the words: a 150px fade from 82% void under the header, a 110px fade into the void at the hero's foot, and inside the shader a darkening under the header, under the label's words (never its dot) and under the status line.

Grain comes in two layers. In the hero the shader adds fine film grain to its ground, drawn once with its still frame. Over the whole page a fixed SVG fractal noise, desaturated and remapped to centre on mid-grey in sRGB, blends as an overlay: it textures without lifting, and the void stays #060918.

Only the app's own surfaces cast shadows: a 1px ring, periwinkle or, where the screen shows a session asking, gold; a short contact shadow; and a long soft drop, which under the hero's window is a gold underglow. The one action with a shadow is the hero's Download, a lit top edge over a soft drop.

### Shadow Vocabulary
- **Window** (`box-shadow: 0 0 0 1px rgb(255 194 75 / .7), 0 4px 10px rgb(3 5 16 / .5), 0 36px 70px -20px rgb(255 194 75 / .32)`): the hero's app window, which shows a session asking: a gold ring and a gold underglow.
- **Screenshot** (`box-shadow: 0 0 0 1px rgb(142 156 230 / .3), 0 3px 8px rgb(3 5 16 / .5), 0 34px 70px -24px rgb(3 5 16 / .95)`): every crop in What Floqix does.
- **Screenshot, asking** (`outline: 1px solid rgb(255 194 75 / .7); box-shadow: 0 3px 8px rgb(3 5 16 / .5), 0 34px 70px -24px rgb(0 0 0 / .8)`): the crop of the edit that waits for your answer.
- **Primary action** (`box-shadow: inset 0 1px 0 rgb(255 255 255 / .1), 0 16px 32px -14px rgb(0 0 0 / .6)`): a lit top edge and a soft drop under the hero's Download.
- **Word halo** (`text-shadow: 0 0 3px var(--void), 0 0 10px var(--void), 0 0 18px var(--void)`): a scrim of void behind the label on the field.

### Named Rules
**The No Boxes Rule.** One field owns the page and type sits on it, never in boxes. Facts, the Also in Floqix list, downloads and questions are divided by hairlines and space; no card, panel or tinted container holds content. The only filled surfaces are the app's own screens and the code well, which is recessed, darker than the void, not raised.

**The Emitted Light Rule.** A zero-offset coloured glow belongs only to things that give off light: the particles, the spine and its nodes, a session's dot, the gold point under the window. A surface never glows to look raised; it takes an offset, soft-blurred shadow.

## Shapes

The form language is straight lines and small corners, with circles kept for signals.

- **Lines:** hairlines (1px, Hairline) are the only dividers. The header's rule is a hairline gradient from 35% to 12% periwinkle with a 13px tick at its middle.
- **Corners:** 4px on every action and the skip link; 6px on the code well; the app's own corner on its screens, 10px for the window and its crops and 11px for crops of its dialogs.
- **Circles:** the dots on the label and the status line (7px), the spine's nodes (12px), the gold point (10px) and its ring (28px) under the window, the header's round download button (46px).

### Named Rules
**The Matching Frame Rule.** A frame takes the corner of what it frames: 10px for the app's window and its crops, 11px for its dialogs. Never round a screenshot to a house radius.

## Components

### Buttons
Square, quiet and tracked: the download's arrow leans forward on hover and its edge turns gold.
- **Shape:** gently squared (4px), 54px tall, 0 18px padding, 12px between the mark, the label and the arrow (18px, drawn at 1.3 stroke, with 8px more space before it).
- **Primary:** Download for your system. Indigo fill (the vertical gradient in the hero; flat Action Indigo elsewhere) with a 1px Action Edge border and a Paper label. The drawn Windows mark (17px) leads it only while it downloads the Windows installer; on macOS and Linux the label names that system and the link goes to its downloads.
- **Ghost:** Source on GitHub. No fill, a 1px gold border at 75%, a gold label led by GitHub's mark (16px, white, unchanged from GitHub's drawing), and no arrow; hover fills it with gold at 8%.
- **Hover / Focus:** the primary's border turns gold and its arrow moves 3px right (.4s, house ease); colours change over .3s. Focus is a 1.5px gold outline 4px out.
- **Narrow:** at 560px and below, and from 901 to 1180px, the two stack full width; the primary spreads its contents across the width, arrow at the right, and the ghost centres its mark and label.

### Download links
- **Style:** at least 56px tall, 0 20px padding, 4px corners, a 1px periwinkle border at 40%; the label in Button type, Paper, and the file type at the right in Martian Mono (13px, Soft, its own case).
- **Main installer:** Action Indigo fill with an Action Edge border. Hover turns any border gold.
- **Arrangement:** stacked 10px apart under each system's name, in three hairline columns, with the install note (14.5px, Soft) below.

### Navigation
- **Header:** over the field. The logo: its mark, three swifts climbing to the right with the gold one leading, 1.5em tall and 0.6em before the FLOQIX wordmark (the files and their rules are in `../docs/logo/`); the descriptor "For Claude Code" in tracked Soft capitals; the header rule, taking the remaining width; the links in Nav type, Mist, 32px apart; and a 46px round download button (a 1px periwinkle border at 45%, an 18px drawn download arrow at 1.4 stroke). Hover turns a link gold, and the round button's ring with its arrow.
- **Narrow:** at 1260px the descriptor and rule go, at 1180px the links close to 20px, and at 950px only the round button stays.
- **Footer:** on #04060F under a hairline: the mark and wordmark at 17px, tracked links (11.5px, 0.24em), which wrap onto a second row on a phone, and the disclaimer at the right in small print.
- **Favicon:** the logo's lead bird alone, gold on a Deep Ribbon Indigo tile, as the flock blurs at 16px; as `favicon.svg`, with `favicon.ico` for browsers that want one. Beside it, `apple-touch-icon.png` puts the flock on the tile, and `social.png`, the card a shared link shows, puts the logo and its name over the void.

### The label and the status line
The words on the field.
- **Label:** one, on the ribbon of the session that asks: a 7px gold dot, where that session runs in Label type (Mist), "A session in Docker", and under it its state in sentence case (13.5px, gold), "Waiting for you". It says what kind of place that is, never the session's name or its host's.
- **Dots:** working is Periwinkle with a 3px halo at 20%; answered is a hollow 1.5px Soft ring; waiting is gold with a gold halo at 25%.
- **Legibility:** the Word halo, and the shader darkens the field under the label's words but not its dot, so the dot still sits in the light.
- **Status line:** at the hero's bottom left, in Label type (Soft, 26px apart): the total, without a dot, then how many run in each place, as the window's sidebar shows them: 1 local, 1 in Docker and 2 over SSH. Each place's dot is the state of its session, or of the busier of two, so the one in Docker is gold, and its words with it.

### The hero's moment
The hero holds one moment, a session waiting for you, and nothing in it moves.
- **Window:** the app asking, its question with the diff in place of the text box, framed by the Window shadow's gold ring and underglow.
- **Crest:** where the asking ribbon crests under the window, a 10px gold point inside a 28px ring (1.5px, gold), each edged in void (the point by 2px, the ring by 1.5px inside and out, at 60 to 70%) so they stand apart from the gold light they sit on; the point carries a 3px halo at 22%. They are joined to the window by a 1px lead line that fades from gold at the point to 20% at the window.
- **Field:** one still frame (drawn at 3.2s), redrawn only when the layout changes; no ribbon carries a pulse; the asking ribbon is gold, rose at its ends, and folds edge-on just past the ring, where it glows brightest (at the ring itself on phones, where the fold is smaller).
- **No WebGL:** the hero keeps its CSS ground, the same void and dusk glow, with the window, the label, the crest and the status line intact.

### Screenshot frames
- **Source:** the app's own screens, cut from its real screenshots; `images/SOURCES.md` records each crop's box.
- **Style:** 10px corners (11px for a dialog), App Surface behind, the Screenshot shadow; the crop of the edit that waits for your answer takes the gold outline, and the hero's window the Window shadow.
- **Scale:** in What Floqix does, every screen shows the app at one scale, 0.46 of its own pixels, set as each figure's width and never wider than its column. At 900px and below, tighter cuts at the same scale keep the app's text readable. The feature that asks shows its question there, with the buttons, in place of the whole diff, which is wider than a phone.
- **Hero window:** the whole app window, one full screen: a session in a container asking, marked as waiting in the sidebar, beside sessions on the local machine and on an SSH host.

### The spine
- **Spine:** one thin ribbon of light (WebGL, 1.5 to 7px wide, twisting) down the features' left, with a 12px glowing Mist node at each feature's title. It is gold beside the feature that asks, from its node to the next, and that feature's node is gold. Without WebGL, a 2px gradient line draws the same spine between the same nodes.
- **Motion:** the page's one moving thing. On screen it twists and ripples slowly, drifting a few pixels, and a pulse of light runs down it every 20s. Off screen, in a hidden tab or with reduced motion it holds one still frame.
- **Feature:** a moment on the spine: its title (Title) and text (16.5px/1.6, Body) beside the app's screen, in the order you meet them.

### Also in Floqix
- **Style:** a two-column definition list in the split's right column, under one hairline, beside the heading and its intro: each item's name in condensed capitals (400, 26px/1, 0.01em, Mist) and its description beneath (15.5px/1.55, Soft), closed by a hairline that runs under the item's whole cell, so a row's hairlines line up. An odd last item takes the whole row, its words kept to one column, so its hairline closes the list. 48px between the columns. At 1180px the list takes the full width under its heading, and the last item drops its hairline, since the facts' full-width hairline follows; one column at 900px.

### Code well
- **Style:** the run-from-source commands in Martian Mono (14px/1.75, Mist), with unselectable Soft prompts; 22px 26px padding, 6px corners, a rgb(3 5 16 / .7) fill, darker than the void, ringed by a hairline.

### Questions
- **Style:** a definition list between hairlines: each question in Sofia Sans (500, 19px/1.35, Paper), its answer at 16.5px/1.6 in Body, no wider than 40em, closed by a hairline.

## Do's and Don'ts

### Do:
- **Do** keep the Void (#060918) the one ground; any texture over it must average out to it, as the grain overlay, centred on mid-grey, does.
- **Do** place the hero's ribbons in units of the app window (and, below 900px, of the headline), so the field follows the window at every width.
- **Do** darken the field under every word on it: the header, the copy under the headline, the label's words (not its dot), the status line.
- **Do** show the app only through crops of its real screenshots, one scale per section (0.46 in What Floqix does), each crop's box recorded in `images/SOURCES.md`.
- **Do** frame every app surface with a 1px ring and a long soft drop, at the corner of what it frames: periwinkle, or gold where the screen shows a session asking.
- **Do** theme the browser's own surfaces from the palette: gold selection with void text, a gold caret, an indigo scrollbar on the void, a 1.5px gold focus outline 4px out.
- **Do** hold the hero on one still moment and let the spine of light be the page's one moving thing; ease transforms on cubic-bezier(.16, 1, .3, 1); hold the spine still for reduced motion, and keep the CSS ground when WebGL is missing.

### Don't:
- **Don't** put content in cards, panels or tinted boxes; divide with hairlines and space.
- **Don't** fall back to the category default the direction refused: a centred headline over a product screenshot on a flat dark gradient, then a row of icon feature cards.
- **Don't** use gold for anything but a session waiting for you and the visitor's own hand; the secondary action's outline is the one resting exception.
- **Don't** use Ember Rose anywhere but inside a warm ribbon's light.
- **Don't** put a tracked label above a heading as an eyebrow; tracked capitals live at the margins.
- **Don't** set prose, labels or headings in Martian Mono.
- **Don't** mock up, redraw, recolour or restyle the app's screens.
- **Don't** use any Anthropic or Claude logo, mark or look.
- **Don't** give a surface a zero-offset coloured glow; glow is for what gives off light.
