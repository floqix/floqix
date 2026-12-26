# Larder

Larder keeps your recipes, plans the week's meals and writes the shopping list for them.

## Folders

- `apps/` holds what runs, in two folders that share one `package-lock.json`:
  - `apps/web/` holds the site, in TypeScript and React, with its notes in `apps/web/CLAUDE.md`. Its commands, such as `npm install` and `npm start`, run in that folder.
  - `apps/api/` holds the server the site talks to, which keeps the recipes, works out the shopping list and emails you the week's plan on Sunday evening, with its notes in `apps/api/CLAUDE.md`. Its commands, such as `npm install` and `npm test`, run in that folder.
- `recipes/` holds the sample recipes that the tests and the screenshots use.
- `guide/` holds the guide, with a page for each feature.

## What goes in CLAUDE.md

Put each note in the deepest `CLAUDE.md` whose folder holds everything it's about, as Claude reads one only when it opens a file in its folder, so a note any higher than it needs to be is clutter in all the work it isn't about. Keep each note to a sentence or two, say why as well as what, and take out one that no longer holds in the same change that made it wrong. When a note only says where something is, leave it out, since the code says that already. A rule about the whole site goes in `apps/web/CLAUDE.md`, not here, and one about a single page goes in that page's own folder. Names of people, machines and accounts never go in a note.

## Units

Amounts are kept in grams and millilitres, and shown in the units you picked in Settings.

- Round only what's shown, never what's kept, or a recipe you double and halve again comes back changed.
- A pinch, a handful and "to taste" have no amount, so the shopping list names them without one.

## Before you merge

- Run the type check, the tests and the build in each folder you changed.
- A change to what the server answers goes in both folders at once, since the site reads it: change the types in `apps/api/src/types.ts` first, then what reads them in `apps/web/src/server/`, and run the tests in both before you push, as each folder's tests can pass on their own while the two no longer fit together.
- Take the guide's screenshots again when a page it shows has changed, with `npm run screenshots` in `apps/web/`, and look at each one before you commit it.
- Write what changed for the people who use Larder in `guide/whats-new.md`, in a sentence, without the names of files or functions.

## Releases

A release goes out on Mondays, from `main`, once the tests have passed there.

- The version is the one in `apps/web/package.json`, and its tag starts with a `v`.
- If the site and the server can't go out together, the server goes first.
