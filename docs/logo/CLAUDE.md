# docs/logo

The Floqix logo, which the user chose on 20 December 2026: three swifts flying up and to the right in a V, the one in front gold. As on the site, gold is the visitor: here, you at the head of your sessions. The two behind are Periwinkle and Mist on dark grounds, and Dusk Blue and Deep Ribbon Indigo on light ones (see `site/DESIGN.md`). Claude Code drew it as SVG, from the user's picks among its sketches.

## Files

- `floqix-mark.svg`: the mark, for dark backgrounds. `floqix-mark-light.svg` is for light ones, with a deeper gold, #C08400, as the site's #FFC24B nearly vanishes on white: 1.46:1 against #F3F4FA, where #C08400 reaches 2.92:1. `floqix-mark-black.svg` and `floqix-mark-white.svg` are in one colour.
- `floqix-lockup.svg` and `floqix-lockup-light.svg`: the mark with the name, FLOQIX in Sofia Sans Medium tracked 0.42em as in the site's header, turned into outlines so they need no font. Nothing in the repository shows them: they're for a page elsewhere that asks for a logo, the light one for a light background.
- `floqix-app-icon.svg`: the app icon, the flock on a Deep Ribbon Indigo tile. `floqix-app-icon-small.svg`: the gold bird alone, drawn heavier, for 32 px and below, where the flock blurs.
- `floqix-avatar.png`: the GitHub organization's avatar, 500 px, the tile's colour edge to edge, as GitHub rounds it itself. `floqix-social.png`: the repository's social preview on GitHub and the card a link to the site shows, 1280 by 640, with the website's hero on it. It's drawn with the README's pictures (see "Drawing the README's pictures" in `docs/CLAUDE.md`), and GitHub takes at most 1 MB. GitHub takes both only by hand: the avatar in the organization's settings, the preview in the repository's.

## Where it's used

- The app's icons, in `app/ui/build/` (see "Installers" in `app/ui/CLAUDE.md`): `icon.ico` for Windows, 15 sizes from 16 to 256 px; `icon.icns` for macOS, drawn to Apple's icon shape, a rounded square 824 px wide on a 1024 canvas; and `icons/` for Linux, PNGs from 16 to 512 px. Each is the small icon at 32 px and below and the flock above.
- The site, in `site/`: `favicon.svg` and `favicon.ico`, the small icon; `apple-touch-icon.png`; `social.png`; and the mark, drawn inline in `index.html`'s header and footer.
- The documentation, in `app/doc/`: the mark, in the header of each page, which its build draws inline from `floqix-mark-light.svg`, with the dark theme's colours in `app/doc/src/browser/docs.css`. Its icons and its card are the site's.
- The README's banner, in `docs/images/readme/`.

## Changing it

- Every file is drawn from the same three bird shapes. Change the mark here, then make every file again from it, the raster ones too: each size rendered from the SVGs, as resvg renders them; the `.ico`'s sizes stored as 32-bit bitmaps, and the 256 px one as a PNG; and the `.icns`'s as PNGs. Keep the small icon for 32 px and below. The README's banner and the card take the mark from `floqix-mark.svg`, so draw those again too.
- The paths in `site/index.html` are a copy of `floqix-mark.svg`'s, so change them together.
- Since macOS 26, macOS shrinks an icon that doesn't fit its rounded square onto a grey tile. The `.icns` is drawn to that shape, but only a layered `.icon` made in Apple's Icon Composer, which needs a Mac, is sure to avoid the tile. electron-builder takes one in `mac.icon`, and building it needs Xcode 26 on the Mac that builds.

## Before it's filed as a trademark

On 20 December 2026, the WIPO Global Brand Database's image search, limited to Nice classes 9 and 42, found no mark like the three birds in formation, while the lone bird looks like many V and swoosh marks already registered. So the flock is the mark to file, not the lone bird alone. EUIPO's TMview wasn't searched, as it doesn't load in an automated browser. A search like this isn't a clearance: have a lawyer search before filing.
