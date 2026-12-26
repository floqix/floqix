# lib

## Logic that only one component uses goes in that component's lib

Prefer keeping JavaScript logic with each component. If something is used in only one component, it goes in the `lib` folder in that component's folder, not this one (see "Where files go" in the repository's `app/ui/CLAUDE.md`).

- The components in a component's folder count as part of it. Logic that several of them use goes in the `lib` folder of the closest component that holds them all, as a component they share would go in its `components` folder (see `src/components/CLAUDE.md`): `attachments.ts`, which the text box and a sent message's files both use, is in `src/components/claude-input/lib/attachments/`.
- A page only lays out components (see `src/pages/CLAUDE.md`), so logic that a page uses goes in the `lib` or `services` folder of the component it's about, not beside the page: the sessions, a service (`Sessions`), are in `src/components/sidebar/services/sessions/`, with the notifications only they use, and their forks in `src/components/sidebar/lib/forks/`.
- Only what no one component's folder holds goes here, such as `utils.ts`, which shadcn/ui wrote. A service that no one component's folder holds goes in `src/services/`, not here, such as `SessionStore` (`session-store/sessionStore.ts`), which the page and the chat both use.

## Services

As the user asked, the page's services are classes that `renderer.tsx` makes once and hands down through React context (see "Classes" in the `coding-style` skill, `.claude/skills/coding-style/SKILL.md` at the repository's root): `PagePerformance`, in `src/services/page-performance/`, `FeaturesInDevelopment`, which features still being built are on, in `src/services/features-in-development/`, `HostStatuses`, how the connection to each host is, in `src/services/hostStatuses.ts`, `HostHealths`, how each host is, in `src/services/hostHealths.ts`, `HostVersions`, the version of each host's host server and the latest one, in `src/services/host-versions/hostVersions.ts`, and `SessionStore`, the sessions as the app has saved them, in `src/services/session-store/sessionStore.ts`; `AccountUsage`, how much of your Claude plan is used, which the chats, the banner over them and Settings' Usage tab share, in `src/services/account-usage/accountUsage.ts`; `HostSignIns`, signing Claude in on each container and host, with Claude Code installed there first, which Add a container, Add a host, the Hosts page and the chats share, in `src/services/hostSignIns.ts`; and the sidebar's `Sessions`, which the main page gets once the sessions are read, in `src/components/sidebar/services/sessions/`. Only `HostStatuses` and `SessionStore` haven't moved yet.

## How each host is

As the user asked, the app knows whether a session would work on each container and SSH host it has, and on the local machine, not only whether it can reach it. Each host checks itself (see "Health checks" in `app/host/CLAUDE.md`, at the repository's root), and the app's main process asks it every 30 seconds for what it last found: `HostHealthMonitor`, in `host-health-monitor/`, one for each host, which `HostHealths` keeps.

The page keeps it in a service of its own (`HostHealths`, in `src/services/hostHealths.ts`). `HostAvailability`, in `host-availability/`, makes the one word of it that the Hosts page and the Projects page show of a host, from how the connection to it is (`HostStatuses`) and how it says it is, and a host's own page shows what each check found (see `src/components/hosts-page/CLAUDE.md`). `window.hosts` is where it comes from (see `HostsBridge`):

- `healths()` gives how each host is, by its ID, and `onHealth(listener)` each change.
- `checkHealth(id)` has the host check itself now, as when you open its page, and `onHealth` hears at once that it does, and what it found, usually within about a second.
- The local machine's ID is 0. It's there once its host server has been needed, for a chat or for `checkHealth(0)`.

How a host is (`HostHealth`) has a status, with what's behind it: what each check found (`results`), the names of those that fail, which is all that an older host server says (`failed`), and when they ran; whether they run now; whether Anthropic refused Claude's sign-in in a chat there, which no check finds; and while the app can't reach the host, why, in the words of what kept it from it, such as ssh's. The statuses:

- `healthy`: every check passed there as they last ran.
- `unhealthy`: the app can reach the host, but a check fails there, or Claude's sign-in was refused in a chat there.
- `connecting`: the app tries to reach the host because you asked, or has just reached it and doesn't know how it is yet. A host where a check fails stays so for about ten seconds, as three rounds in a row have to fail, unless `checkHealth` is called, whose round counts by itself.
- `offline`: the app can't reach the host, or nothing comes from it any more.
- `unknown`: the app can reach the host, but its host server is from before the health checks, so that's all it knows, and the Hosts page says Connected, or Unhealthy where the app itself finds no Claude Code or no sign-in there (`HostSignIns`). Updating the container or the SSH host puts that right.

Some of it a host can't find out by itself, so the app does:

- A host that hangs sends nothing, so no chat there fails either. Once nothing has come from it in the ten seconds after it was asked, three times in a row, the app takes it as offline, and connects to it anew, which its sessions run on through. On the local machine it keeps the connection, as the sessions there would end with it.
- When something goes wrong in a chat, it has the host check itself at once: when claude can't start or exits, when nothing comes from the API, or when a turn fails, and again once Claude answers (`HostHealthSignals`, in `src/components/claude-input/lib/tab-claude/`).
- When Anthropic refuses Claude's sign-in in a chat, the host is unhealthy whatever its own checks say, and Claude counts as signed out there, until Claude answers in a chat there, you sign in again, or Anthropic accepts the sign-in after all (see "Signing Claude in" in `app/host/CLAUDE.md`, at the repository's root). claude goes on sending a refused request for minutes, so the second time counts already. The first may only be a token that has expired, which claude renews by itself. `RefusedSignIns` keeps these hosts in a file in the app's data folder, so that one is unhealthy still once the app has been opened again.
