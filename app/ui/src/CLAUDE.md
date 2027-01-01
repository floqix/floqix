# src

## UI direction

The app's layout is a sidebar with the sessions and projects, and under them the pages, such as Tasks, Hosts and Skills; beside it, a session's chat, or the page you've opened; and at the chat's right, a side panel with Artifacts, Performance and Changes. Planned, and not built yet: a tab strip per session (chat, terminals, files), more in the side panel (Summary, Files, Browser, Reviews), and a Kanban board of sessions by status.

- Whenever you add a UI component or change how one looks, make it look and move like the rest of the app, even when the request doesn't mention it. Its text comes from the text styles and its colours and shadows from the palette (see Typography and Colours below). Take its sizes, spacing and corners, its icons, its animations and transitions, and how it responds to hover, press, focus and the keyboard from the closest component the app already has, not from our shadcn/ui theme's defaults or values of your own.
- As the user asked, the app is consistent: what does the same job anywhere in it looks, reads and behaves the same, so nothing has to be learnt twice (see "Consistency" below).
- What the user asks for comes first. If they describe a component differently or give a reference, follow them.
- Build only the piece that was asked for.
- Write the component in our stack: TypeScript, our shadcn/ui setup, and `@mynaui/icons-react` for icons. Don't edit a shadcn/ui component to restyle it: `src/components/ui/CLAUDE.md` says what you can change.
- How a component's code is written, from its props and event handlers to its classes and who may style its elements, is in "Components" in the `coding-style` skill (`.claude/skills/coding-style/SKILL.md`, at the repository's root).
- As the user asked, every dialog has an ✕ in its top right corner that closes it, even one that opens over another with a back arrow, where the ✕ closes both. Build a dialog on `Dialog` (`components/common/dialog/`), which draws the ✕; a dialog a design review draws in place has one too.
- As the user asked, every UI component is tested at smaller widths, and where one would make no sense below some width, the app doesn't let it get that narrow (see Narrow windows below).

### Consistency

As the user asked, the same job is done the same way everywhere in the app. Whenever you add or change a piece of UI, look for every other place that does that job, and match it, or change them all together. When the user asks for a change to one of them, it holds for the others too, unless they say otherwise.

- What makes a thing and what changes it later offer the same settings, with the same labels, defaults, hints, checks and messages, laid out in the same order, from the same component: New project has the Advanced section, with the limit on concurrent sessions, that the Settings tab of a project's page has (`components/project-advanced-section/`). A setting you can change only once a thing exists, or only set as it's made, is the exception, and its notes say why. A project's folder is in both, from one component (`components/project-folder-field/`).
- One action has one name wherever it's offered, in a menu, a button, a tooltip or an `aria-label`, and rows of the same kind, such as a project's and a host's in the sidebar, offer their actions in the same order, from the same menu items.
- Dialogs are built on `Dialog`, with Cancel and then the near-black action at the bottom right, from `DIALOG_BUTTONS`, and named for what it does, such as Create project or Update. Their fields take their look from `FormStyles` (`components/common/lib/formStyles.ts`), not classes of their own: label above, 32px field, a hint or what's wrong under it, in the same words for the same problem, such as "Give the project a name.". Menus' rows take `MenuStyles`, each with its 15px icon and its words in a span that truncates, and a line before the red row that deletes or removes.
- Empty, loading and failed states, and asking before something is deleted, look and read the same on every page.
- As the user asked, a command or script the app asks you to copy and run, such as `CommandBox`'s, always shows whole: never folded, clamped to a few lines, cut off or behind a chevron or a "show more", however long it is. You should see all you're about to run without clicking anything. It wraps instead.
- Where something has to differ, such as a step only a host has, keep the difference as small as it can be, and say in the component's notes that the user chose it.

### Narrow windows

The narrowest the window gets is 640px (`minWidth` in `main.ts`): 200 for the sidebar at its narrowest, and 440 for the centre panel. Every component has to work there.

- Before you merge a new component, or a change to one, look at it in the narrowest window too, holding all that it can at once: long names, and every button of a row showing. Nothing may be drawn over something else, cut off, or squeezed until it can't be read.
- Have an end-to-end test show it holding as much, and write one if none does. Each screenshot a test takes is checked for all of that, at the test's own size and in the narrowest window, and the test fails on what's wrong (see "Narrow windows" in `e2e/CLAUDE.md`, at the repository's root).
- As a component narrows, a name truncates, where you can read it whole elsewhere, such as in a tooltip or on the page it opens; other text wraps; what's beside something moves under it; what something next to it says too is left out, such as a word beside its icon, as the text box's row does (`FittedRow`); and a side panel covers what it's about until it's closed (`SidePanelRoom`, with `FocusUnderPanel` for the focus).
- Go by the room the component has, not by the window's width, as the sidebar and the side panel leave it more or less: with `flex-wrap`, or a container query, `@container` around it and a variant such as `@max-md:` on what changes.
- `shrink-0` is for what has to stay whole, such as an icon or a button. A row of nothing else is drawn over what's beside it once its room runs out, as the text box's was, so let such a row wrap, or leave some of it out.
- What can't work in the room it has there needs a wider narrowest: its panel's (`minWidth` on `ResizablePanel`), or the window's, in `main.ts` and in `App.NARROWEST` in `e2e/lib/app/app.ts`.

### What you can resize

As the user asked, whenever the app lets you change how something is laid out, such as dragging a panel's edge or a column's, think through what happens at the extremes before you build it, and give it limits so that no setting makes something hard to read or pointless. The Tasks page's columns once let a few columns be dragged so wide that the tasks' names were left a word or two.

- Give every resizable piece a narrowest and a widest, worked out from what it holds, not a number picked out of the air. Its narrowest still shows what it's for, such as a column's header with its sort arrow, or the button it holds. Past its widest it would only gain empty space. A column of short words that don't change, such as a status, needs little more than its longest; one of names of any length, such as a project's, goes further; and one that holds only a button doesn't resize at all.
- Make sure no setting takes too much from what's beside it. Whatever the others take, the main content, such as a chat or the tasks' names, keeps room to be read: a floor of its own, which a drag stops at, as `roomBeside` keeps the chat on `ResizablePanel` and `ColumnLayout` keeps the names at 200px. In a window so narrow that even the defaults leave less, what you chose leaves it no less than the defaults would.
- Go through all of it at once, at every extreme: each piece at its narrowest and at its widest, with the others at theirs, in the narrowest window and in a wide one, with long names, and with a width saved from a wider window or before the limits changed, which is brought within them as it's read.
- Test the limits: a unit test for each, as `columnLayout.test.ts` has, and look at it in the app at each extreme (see Narrow windows above).

## Typography

All text uses one of the text styles in `styles/typography.css`, and nothing else sets a size, line height or letter-spacing. Before you style text, find the style there whose notes describe what you're building, and see `styles/CLAUDE.md` for how to use it.

## Colours

All colour comes from the palette in `styles/colors.css`, and nothing else writes a colour. Before you colour something, find the colour there whose notes describe what you're building, and see `styles/CLAUDE.md` for how to use it.

## Where styles go

- `styles/` holds only the styles the whole app shares: `app.css`, the stylesheet the app loads, `typography.css`, the text styles, `colors.css`, the colours and shadows, and `centreColumn.css`, the column the centre panel's content sits in (see `styles/CLAUDE.md`). Don't put a style that only one component uses there.
- A style that only one component uses goes in a CSS file named after that component, in the component's own folder beside its `.tsx` file, such as `components/reply-markdown/ReplyMarkdown.css` next to `ReplyMarkdown.tsx`. `components/CLAUDE.md` says where component folders go.
- Import each of these files from `styles/app.css`, not from its component. Tailwind writes out a theme value, such as a text style or a font weight, only when its one build uses it, and it doesn't read a CSS file that is built on its own. So a style file that its component imports itself can quietly lose its sizes and weights.
- When a second component needs a style from a component's file, move that style into `styles/`.
- These rules are about CSS files. Tailwind classes written in a component's JSX stay where they are.

## Design reviews

When you have different UI or UX options to present to the user, or the user wants to see the alternatives for a piece of UI before choosing, show them as a design review: a page in `pages/`, drawn with the app's own components, which you build into one HTML file and report as a preview, so the user opens it in the side panel of your chat rather than in a window of its own. `pages/CLAUDE.md` says how. The `ui_ux_design` skill (`.claude/skills/ui_ux_design/SKILL.md`, at the repository's root) takes a design from research to the user's pick, so follow it whenever you make one.

## index.css comes from shadcn/ui

The shadcn CLI wrote `index.css` when it set the project up with `npx shadcn init --preset nova --base radix`: the imports, the light and dark colour variables, the `@theme inline` block and the base styles. Only three lines are ours: `@import "tailwindcss";` at the top, and the Geist Mono `@import` and `--font-mono` lines. The CLI also wrote `lib/utils.ts` (as `utils.js`), whose `cn()` its components import (see `components/ui/CLAUDE.md`). Ours only joins class names, with no package behind it (see "Writing an element's classes" in the `coding-style` skill): if a re-run of init rewrites the file so that `cn()` merges classes, or adds a package for it, such as `cn`, `clsx` or `tailwind-merge`, put our `cn()` back and remove the package.

- Put our own styles in `styles/` or beside their component (see "Where styles go"), not in `index.css`. `styles/app.css` is the stylesheet the app loads: it imports `index.css`, then our shared files: `styles/colors.css`, which sets shadcn's colour names to our own colours, so `index.css`'s own colour values go unused, and `styles/typography.css`, the text styles. Then come the components' style files.
- Whenever the `shadcn` package's version changes, re-run init with the new version so the theme matches it:

  ```
  npx shadcn@<version> init --preset nova --base radix --force --yes --no-monorepo --no-rtl --no-reinstall
  ```

  `--force` lets it replace `components.json`, and `--no-reinstall` leaves `components/ui/` alone (`components/ui/CLAUDE.md` covers those). It merges the theme into `index.css` rather than replacing the file: a test on 2026-11-27 kept our Geist Mono lines. Check `git diff` afterwards.
