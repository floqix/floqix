# lib

## Logic that only one component uses goes in that component's lib

Prefer keeping JavaScript logic with each component. If something is used in only one component, it goes in the `lib` folder in that component's folder, not this one (see "Where files go" in the repository's `ui/CLAUDE.md`).

- The components in a component's folder count as part of it. Logic that several of them use goes in the `lib` folder of the closest component that holds them all, as a component they share would go in its `components` folder (see `src/components/CLAUDE.md`): `attachments.ts`, which the text box and a sent message's files both use, is in `src/components/claude-input/lib/attachments/`.
- A page only lays out components (see `src/pages/CLAUDE.md`), so logic that a page uses goes in the `lib` or `services` folder of the component it's about, not beside the page: the sessions, a service (`Sessions`), are in `src/components/sidebar/services/sessions/`, with the notifications only they use, and their forks in `src/components/sidebar/lib/forks/`.
- Only what no one component's folder holds goes here, such as `utils.ts`, which shadcn/ui wrote. A service that no one component's folder holds goes in `src/services/`, not here, such as `SessionStore` (`sessionStore.ts`), which the page and the chat both use.

## Services

As the user asked, the page's services are classes that `renderer.tsx` makes once and hands down through React context (see "Classes" in the `coding-style` skill, `.claude/skills/coding-style/SKILL.md` at the repository's root): `PagePerformance`, in `src/services/page-performance/`, `FeaturesInDevelopment`, which features still being built are on, in `src/services/features-in-development/`, `HostStatuses`, how the connection to each host is, in `src/services/hostStatuses.ts`, and `SessionStore`, the sessions as the app has saved them, in `src/services/sessionStore.ts`; `AccountUsage`, how much of your Claude plan is used, which the chats, the banner over them and Settings' Usage tab share, in `src/services/accountUsage.ts`; `SkillSyncs`, where each skill is synced, which the Skills page and the + menu share, in `src/services/skillSyncs.ts`; `HostSignIns`, signing Claude in on each container and host, with Claude Code installed there first, which Add a container, Add a host and the chats share, in `src/services/hostSignIns.ts`; and the sidebar's `Sessions`, which the main page gets once the sessions are read, in `src/components/sidebar/services/sessions/`. Only `HostStatuses` and `SessionStore` haven't moved yet.
