# lib

## Logic that only one component uses goes in that component's lib

Prefer keeping JavaScript logic with each component. If something is used in only one component, it goes in the `lib` folder in that component's folder, not this one (see "Where files go" in the repository's `ui/CLAUDE.md`).

- The components in a component's folder count as part of it. Logic that several of them use goes in the `lib` folder of the closest component that holds them all, as a component they share would go in its `components` folder (see `src/components/CLAUDE.md`): `attachments.ts`, which the text box and a sent message's files both use, is in `src/components/claude-input/lib/attachments/`.
- A page only lays out components (see `src/pages/CLAUDE.md`), so logic that a page uses goes in the `lib` or `services` folder of the component it's about, not beside the page: the sessions, a service (`Sessions`, in `sessions.ts`), belong in `src/components/sidebar/services/`, and their notifications and forks in `src/components/sidebar/lib/`.
- Only what no one component's folder holds goes here, such as `utils.ts`, which shadcn/ui wrote. A service that no one component's folder holds goes in `src/services/`, not here, such as `SessionStore` (`sessionStore.ts`), which the page and the chat both use.

## Services

As the user asked, the page's services are classes that `renderer.tsx` makes once and hands down through React context (see "Classes" in the `coding-style` skill, `.claude/skills/coding-style/SKILL.md` at the repository's root): `PagePerformance` (`pagePerformance.ts`), `HostStatuses` (`hostStatuses.ts`) and `SessionStore` (`sessionStore.ts`), which belong in `src/services/`; the chat's `AccountUsage` (`src/components/claude-input/accountUsage.ts`), which belongs in `src/components/claude-input/services/`; and the sidebar's `Sessions` (`src/components/sidebar/sessions.ts`), which the main page gets once the sessions are read and which belongs in `src/components/sidebar/services/`. None has moved yet.
