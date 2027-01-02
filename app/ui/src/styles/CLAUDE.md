# styles

`app.css` is the stylesheet the app loads, `typography.css` holds the app's text styles, `colors.css` its colours and shadows, and `centreColumn.css` the column the centre panel's content sits in (see "The centre panel beside the sidebar" in `src/pages/CLAUDE.md`). `src/CLAUDE.md` says what else goes in this folder.

## Text styles

`typography.css` holds a fixed set of text styles, and all text in the app uses one of them. Each style is one class, `text-<name>`, that sets the size, line height and letter-spacing together, and a heading's weight too. The set stays small on purpose: a style is a decision made once, so components don't each pair a size with a line height of their own.

- Before you style text, find the style whose notes say what it's for, and use it on its own. Don't set a size, line height or letter-spacing any other way: no `leading-*` or `tracking-*` classes, no Tailwind sizes such as `text-xs` or `text-sm`, no raw values such as `text-[13px]`, and no `font-size`, `line-height` or `letter-spacing` in a CSS file or an inline style. `npm run build` checks this (`scripts/check-text-styles.ts`) and fails if it finds one.
- On top of a style you may add a weight (`font-normal`, `font-medium` or `font-semibold`), `font-mono`, `tabular-nums` and one of the colours (see Colours below).
- In a CSS file, use a style with `@apply`, such as `@apply text-reply;`.
- When you use a style somewhere new, add the file to its "In this repo" line.

## Adding a text style

Add one only when no style fits, and prefer an existing style when the difference wouldn't be noticed.

- Add each new style in a commit of its own, separate from the work that needs it: the style in `typography.css`, with a name that says what it's for and a note above it on where it goes. Moving existing components onto the style can go in the same commit; nothing else does.
- Build the work that needs it in the commits after that one.

## Colours

`colors.css` holds a fixed set of colours and shadows, and all colour in the app comes from it, as all text comes from the text styles. Each colour is a Tailwind theme colour, `--color-<name>`, so every colour utility takes it (`text-<name>`, `bg-<name>`, `border-<name>`, `outline-<name>`, `ring-<name>`, `fill-<name>` and the rest), and each shadow is `shadow-<name>`. As with the text styles, a colour is a decision made once, so components don't each mix a grey of their own.

- The colours are a light theme. The shades our components mix from them have names that say what each is for. They take the place of shadcn/ui's colours of the same names in `src/index.css`, so shadcn's components match.
- Before you colour something, find the colour whose notes say what it's for, and use it as it is. Don't write a colour any other way, in a class, a CSS file or an inline style: no raw values such as `text-[oklch(0.48_0_0)]`, `#9d0006` or `rgb()`, no opacity on a colour such as `bg-destructive/12`, no `color-mix()`, and none of Tailwind's own colours such as `bg-white` or `bg-neutral-50`. `transparent` and `currentColor` are fine, and so is black in a mask, which only uses its opacity. `npm run build` checks this (`scripts/check-colors.ts`) and fails if it finds one.
- In the chat, the conversation and the text box, muted text and icons are `chat-muted`, and outside it `muted-foreground`.
- In a CSS file, read a colour as `var(--color-<name>)` and a shadow as `var(--shadow-<name>)`, or `@apply` its class.
- A filled button sets `--button-color` to its fill, such as `[--button-color:var(--color-primary)]`, and takes `bg-button` and `border-button-edge`, `hover:bg-button-hover` and `hover:border-button-hover-edge` while you point at it, and `data-pressed:bg-button-active`, `data-pressed:border-button-active-edge` and `data-pressed:transition-[color,box-shadow,opacity]` while you press it, as the send button and a dialog's buttons do. `ButtonPresses` (`src/services/button-presses/`) marks the button you press with `data-pressed`. That shows a quick click for long enough to see it, shows Enter's too, and stops showing a press once you slide off the button, none of which `active:` does.
  - The user asked for this, as pressing a near-black button didn't seem to do anything. From a design review, they picked a press that shows by colour alone, near-black getting lighter and the other fills darker (A). They turned down one that also draws the fill in by 2px (B), one that sinks in under a shadow (C), and one that leaves a ring as you let go (D). Having Save and Create project say that they're at work (E) was offered beside it, and not picked. The review is in the commit that added it, `588e9db4`.
- A colour that one component uses names its files in an "In this repo" line; when you use it somewhere new, add the file. The common ones, used all over, don't list theirs.

## Looping animations

An animation that runs until something stops it, such as a spinner, a blink or the thinking row's dots, runs through `LoopAnimation.useLoopAnimation`, or `LoopAnimation.useSpin` for a spinner, in `src/lib/loopAnimation.ts`: never as an `infinite` CSS animation, nor Tailwind's `animate-spin`, `animate-pulse`, `animate-ping` or `animate-bounce`.

- React listens at its root for every event the page can send, `animationiteration` among them, so Chromium wakes the page's main thread at each iteration of every infinite CSS animation, and each wake draws a whole frame of the open conversation there. With many sessions working, their spinners kept the main thread busy and slowed the app down. An animation from `element.animate` sends no events.
- Animate only `opacity` and `transform`, which the compositor runs without the main thread. Anything else, such as a background's position, the main thread paints every frame, however it's run. The one left is the band across a wrapping path on the thinking row (`ThinkingRow.css`), which shows only while Claude changes a file.

## Adding a colour

Add one only when no colour fits, and prefer an existing colour when the difference wouldn't be noticed.

- Add each new colour in a commit of its own, separate from the work that needs it: the colour in `colors.css`, with a name that says what it's for and a note above it on where it goes. Write a shade of another colour as a mix of it, such as `color-mix(in oklch, var(--color-foreground) 64%, transparent)`, so it follows that colour. Moving existing components onto the colour can go in the same commit; nothing else does.
- Build the work that needs it in the commits after that one.
