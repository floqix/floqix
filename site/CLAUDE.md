# site

The Floqix website: one home page in plain HTML, CSS and JavaScript, with no build step and no dependencies. Open `index.html` in a browser to see it, or serve the folder with any static server. Its design, the Shader portal world in the Indigo dusk colours, is recorded in `DESIGN.md` at the repository root, and the decision behind it in `.impeccable/surfaces/site-index-html.md`.

## Files

- `index.html`: the page. The hero, then "A morning with four sessions", three facts about how Floqix runs, the downloads, the questions and the footer.
- `styles.css`: all the styles, with the colours and type as custom properties at the top.
- `field.js`: the hero's field of light, drawn with WebGL. Each ribbon is a session, laid out in units of the app window, so the field follows the window at every width. Without WebGL the hero keeps its CSS background; with reduced motion the field draws one still frame.
- `page.js`: the hero's loop, the download button for the visitor's system, and the links to the newest release.
- `images/`: crops of the app's real screenshots. `images/SOURCES.md` lists where each comes from.

## The hero's loop

`page.js` moves `data-state` on `.hero` through `working`, `waiting` and `done`, and sets `data-press` while Allow once lights up. The CSS shows the question in the window, the ring, the labels and the status line from those attributes, and `field.js` turns the ribbon of the session that asks gold while the state is `waiting`. With reduced motion the hero holds on `waiting`.

## Downloads

The download links in `index.html` point at the v1.1.0 release's files, so they work without JavaScript. `page.js` asks the GitHub API for the newest release and replaces each link with the file whose name ends the same way (`ENDINGS` in `page.js`), and updates the version, date and release-notes link. If the release workflow changes how it names the installers, update `ENDINGS`.

## Keeping it true

The page makes no claim the app can't back: no invented users, quotes or numbers, and it says what isn't built yet and that the installers aren't signed. When a feature ships, or a "not yet" in the questions becomes true, update the page with it. The times of day in "A morning with four sessions" are the story's; the screens are the app's own, so retake them as `docs/CLAUDE.md` says when the app changes how they look.

## Checking a change

Screenshot it with headless Edge. Two things to know:

- Headless Edge won't make a window narrower than about 500 pixels, so a 390-pixel screenshot of the page lays it out too wide. To see a phone width, put the page in an `<iframe>` of that width and screenshot the frame.
- `field.js` keeps WebGL's drawing buffer (`preserveDrawingBuffer`), because without it headless screenshots catch the field blank between frames.
