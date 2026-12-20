# src

## UI direction

The app's planned layout: a left sidebar of sessions and projects, a tab strip per session (chat, terminals, files), a right sidebar (Summary, Files, Browser, Reviews), and a Kanban board of sessions by status.

- Whenever you add a UI component or change how one looks, make it look and move like the rest of the app, even when the request doesn't mention it. Its text comes from the text styles and its colours and shadows from the palette (see Typography and Colours below). Take its sizes, spacing and corners, its icons, its animations and transitions, and how it responds to hover, press, focus and the keyboard from the closest component the app already has, not from our shadcn/ui theme's defaults or values of your own.
- What the user asks for comes first. If they describe a component differently or give a reference, follow them.
- Build only the piece that was asked for.
- Write the component in our stack: TypeScript, our shadcn/ui setup, and `@mynaui/icons-react` for icons. Don't edit a shadcn/ui component to restyle it: `src/components/ui/CLAUDE.md` says what you can change.
- As the user asked, every popup has an ✕ in its top right corner that closes it, even one that opens over another with a back arrow, where the ✕ closes both. Build a popup on `Dialog` (`components/common/dialog/`), which draws the ✕; a popup a design review draws in place has one too.

## Typography

All text uses one of the text styles in `styles/typography.css`, and nothing else sets a size, line height or letter-spacing. Before you style text, find the style there whose notes describe what you're building, and see `styles/CLAUDE.md` for how to use it.

## Colours

All colour comes from the palette in `styles/colors.css`, and nothing else writes a colour. Before you colour something, find the colour there whose notes describe what you're building, and see `styles/CLAUDE.md` for how to use it.

## Where styles go

- `styles/` holds only the styles the whole app shares: `app.css`, the stylesheet the app loads, `typography.css`, the text styles, `colors.css`, the colours and shadows, and `centreColumn.css`, the column the centre panel's content sits in (see `styles/CLAUDE.md`). Don't put a style that only one component uses there.
- A style that only one component uses goes in a CSS file named after that component, in the component's own folder beside its `.tsx` file, such as `components/claude-input/components/message-list/components/reply-markdown/ReplyMarkdown.css` next to `ReplyMarkdown.tsx`. `components/CLAUDE.md` says where component folders go.
- Import each of these files from `styles/app.css`, not from its component. Tailwind writes out a theme value, such as a text style or a font weight, only when its one build uses it, and it doesn't read a CSS file that is built on its own. So a style file that its component imports itself can quietly lose its sizes and weights.
- When a second component needs a style from a component's file, move that style into `styles/`.
- These rules are about CSS files. Tailwind classes written in a component's JSX stay where they are.

## Only the component that draws an element styles it

As the user asked, an element's classes and CSS are set only by the component that renders it. No other component or page changes them: it doesn't hand a component a `className` or `style`, or class names in another prop or in data; its CSS doesn't reach into another component's elements, as `.thinking-step .reply-markdown` or `.list > *` would, and neither do its Tailwind classes, as `[&_div]:` or `*:` would; and its code doesn't change them with `classList` or `style`.

- When a component needs another to look different, the other one offers a prop named for what it means, such as `tone="thinking"` on `ReplyMarkdown` or `animated` on `CollapseChevron`, and picks its own classes for it.
- To place or decorate another component, such as giving it a width in a row or drawing a tree's lines beside it, wrap it in an element of your own and style that, as `StepRun` puts each `StepRow` in a `div` that draws its piece of the tree.
- An element may still follow the state of what's around it, with classes of its own: Tailwind's `group-*`, `in-*` and `has-*`, or a rule in its own component's CSS file that starts from an ancestor, such as `[data-reordering] [data-tab-select]` in `SidebarTab.css`. What inherits, such as the text colour or a CSS variable, passes into children as usual.
- To change the whole window, such as the pointer during a drag, draw a layer of your own over it, as `ResizablePanel` and `ReorderList` do, rather than a class on `<html>` or a rule for every element.
- What a component writes in its own JSX is its own, including what it hands another as children or in a prop, and so are the parts of libraries that leave their look to whoever uses them: Radix's primitives, `@mynaui/icons-react`'s icons, and our icons that only adjust one of those, such as `AcceptEditsIcon`. Shared class strings, such as `DIALOG_BUTTONS` and those in `menuStyles.ts`, are fine on a component's own elements, used whole (see "Writing an element's classes"). shadcn/ui's components take only what `components/ui/CLAUDE.md` allows.

## Writing an element's classes

As the user asked, nothing merges classes: an element gets exactly the classes you write. Where two of them set the same thing, such as `h-8` and `h-7`, or `text-label` and `text-small`, both stay on it, and the one Tailwind's stylesheet puts later applies, wherever each sits in your list. So never write a class meant to replace another: each thing about an element, its height, padding, text style, colour or cursor, comes from one class in its list.

- A list that never changes is one string: `className="flex items-center gap-2"`, or with a shared string, `` className={`${BUTTON} ${GREY_FILL}`} ``.
- A class that depends on state is a ternary in a template literal, giving `''` when it's off: `` className={`shrink-0 ${open ? 'rotate-90' : ''}`} ``. Not `open && 'rotate-90'`, which gives `false`.
- A long list with several such parts is an array of them joined with spaces, one part a line, as `SidebarTab` writes its row: `className={['relative flex h-8', selected ? 'text-foreground' : 'text-muted-foreground'].join(' ')}`.
- When a state changes something the rest of the list sets, take that class out of the rest and write both sides of the ternary: `forking ? 'cursor-default opacity-40' : 'cursor-pointer'`, as `ForkButton` does, never `cursor-pointer` with `cursor-default` added on top.
- A shared class string, such as `DIALOG_BUTTONS` or a constant in `menuStyles.ts`, is used whole, never with classes added that change what it sets. When you need it at another size or in another state, add that variant where the string is, built from the classes the two share, as `Dialog` builds `DIALOG_BUTTONS` and `DIALOG_BUTTONS_SMALL`.
- Sizing elements against each other, such as buttons as wide as each other, is their container's job: give the container a grid or a flex row of its own, as `AgentCard` puts its buttons in a grid, rather than adding classes to each that fight its own.
- Tailwind only finds class names written out in full, so build a list from whole names, never from pieces such as `` `h-${size}` ``.
- `cn()` in `lib/utils.ts` is there only for shadcn/ui's components, which import it (see `components/ui/CLAUDE.md`). Don't use it in ours.

## Design reviews

When you have different UI or UX options to present to the user, or the user wants to see the alternatives for a piece of UI before choosing, show them in the app as a design review: a page in `pages/` that the app starts on with `npm start -- --review=<Name>`. `pages/CLAUDE.md` says how.

## index.css comes from shadcn/ui

The shadcn CLI wrote `index.css` when it set the project up with `npx shadcn init --preset nova --base radix`: the imports, the light and dark colour variables, the `@theme inline` block and the base styles. Only three lines are ours: `@import "tailwindcss";` at the top, and the Geist Mono `@import` and `--font-mono` lines. The CLI also wrote `lib/utils.ts` (as `utils.js`), whose `cn()` its components import (see `components/ui/CLAUDE.md`). Ours only joins class names, with no package behind it (see "Writing an element's classes"): if a re-run of init rewrites the file so that `cn()` merges classes, or adds a package for it, such as `cn`, `clsx` or `tailwind-merge`, put our `cn()` back and remove the package.

- Put our own styles in `styles/` or beside their component (see "Where styles go"), not in `index.css`. `styles/app.css` is the stylesheet the app loads: it imports `index.css`, then our shared files: `styles/colors.css`, which sets shadcn's colour names to our own colours, so `index.css`'s own colour values go unused, and `styles/typography.css`, the text styles. Then come the components' style files.
- Whenever the `shadcn` package's version changes, re-run init with the new version so the theme matches it:

  ```
  npx shadcn@<version> init --preset nova --base radix --force --yes --no-monorepo --no-rtl --no-reinstall
  ```

  `--force` lets it replace `components.json`, and `--no-reinstall` leaves `components/ui/` alone (`components/ui/CLAUDE.md` covers those). It merges the theme into `index.css` rather than replacing the file: a test on 2026-11-27 kept our Geist Mono lines. Check `git diff` afterwards.
