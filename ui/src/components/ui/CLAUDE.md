# components/ui

## These components come from shadcn/ui

`button.tsx` was copied in from shadcn/ui by its CLI (`npx shadcn add button`), from the Radix Nova style. Components added later with `npx shadcn add <name>` land here too, in TypeScript, as `components.json` asks (`"tsx": true`).

- Don't edit these files to customise a component. Wrap it in one of our own outside this folder, so updating it never loses our changes.
- They import `cn()` from `src/lib/utils.ts`, which only joins class names (see "Writing an element's classes" in the `coding-style` skill, `.claude/skills/coding-style/SKILL.md` at the repository's root). So a class you hand one of them through `className` is added to its own, never put in place of one: hand it only what its own classes leave unset, such as its width in your layout. When you need it to look different in a way its own classes decide, stop and ask the user, as that means editing its file or not using it.
- Their files keep the names the CLI gives them, in kebab-case, such as `button.tsx`, rather than the PascalCase our own components' files have.
- Whenever the `shadcn` package's version changes, re-add every component here with the new version. Check what changed, then overwrite:

  ```
  npx shadcn@<version> add <name> --diff
  npx shadcn@<version> add <name> --overwrite --yes
  ```

  Without `--overwrite` the CLI asks before replacing a file, and its default answer is no.
- shadcn/ui's notice in `THIRD_PARTY_NOTICES.md` covers every component here, so adding or re-adding one needs no change there.
