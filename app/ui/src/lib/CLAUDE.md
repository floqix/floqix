# lib

## Logic that only one component uses goes in that component's lib

Prefer keeping JavaScript logic with each component. If something is used in only one component, it goes in the `lib` folder in that component's folder, not this one (see "Where files go" in the repository's `app/ui/CLAUDE.md`).

- The components in a component's folder count as part of it. Logic that several of them use goes in the `lib` folder of the closest component that holds them all, as a component they share would go in its `components` folder (see `src/components/CLAUDE.md`): `attachments.ts`, which the text box and a sent message's files both use, is in `src/components/claude-input/lib/attachments/`.
- A page only lays out components (see `src/pages/CLAUDE.md`), so logic that a page uses goes in the `lib` or `services` folder of the component it's about, not beside the page: the sessions, a service (`Sessions`), are in `src/components/sidebar/services/sessions/`, with the notifications only they use, and their forks in `src/components/sidebar/lib/forks/`.
- Only what no one component's folder holds goes here, such as `utils.ts`, which shadcn/ui wrote. A service that no one component's folder holds goes in `src/services/`, not here, such as `SessionStore` (`session-store/sessionStore.ts`), which the page and the chat both use.

## One class for each unit of work

As the user asked, the code for each of these is in one folder, behind one public class, so what's in the folder matters only to a change in how that one thing works (see "Abstraction" in the `coding-style` skill, `.claude/skills/coding-style/SKILL.md` at the repository's root). Everywhere else, use the class, and when it lacks something you need, give it a method for that rather than import what's behind it.

- What the app has a host do: `HostClients`, in `host-clients/`, gives the `HostClient` of a container, an SSH host or the local machine, which has a method for each thing, such as `previewPage`, `makeWorktree` and `startClaude`. Behind it are the connection to the host, reconnecting, the host server's protocol, and joining it through Docker (`LocalContainer`) or SSH (`SshClient`).
- The app's container on the local machine, which Docker runs: `LocalContainer`, in `local-container/`, which sets it up, updates it and connects to it. Behind it are the `docker` command, and downloading the container's image.
- Logging in to a container on a remote host or to an SSH host: `SshClient`, in `ssh-client/`. Behind it are the system's `ssh` and its options, the app's key, and the host keys the app trusts. The page has that key's public half from `AppKey`, in the same folder.
- What the app has claude do: `ClaudeClient`, in `claude-client/`, has a method for each thing, such as `sendMessage`, `interrupt` and `setModel`, and tells its listener what claude does. Behind it are the messages in JSON that the two send each other. `OneOffClaude`, in `oneOffClaude.main.ts`, starts a claude for a single question.
- Whether a session would work on a host: `HostHealths`, in `host-healths/` (see "How each host is").
- Signing Claude in on a host, with Claude Code installed there first: `HostSignIns`, in `host-sign-ins/`.
- The tools the app gives Claude: `AppMcpServer`, in `app-mcp-server/`.
- Looking for a new version of the app, and installing it: `AppUpdates`, in `app-updates/`.
- Measuring how busy the app and the system are: `BusyMeasures`, in `busy-measures/`.
- Hosts for an app started with `--mock-hosts`, which reaches no real one: `MockHosts`, in `mock-hosts/`. Behind it are the mock of a host server, and the claudes it runs.
- What the page and the main process send each other: `Bridge`, in `bridge/`, with its channels typed in `bridge.ts`.
- Running the `claude` that's installed, for a chat, a question or one of its commands: `ClaudeCommand`, in `claude-command/`. Behind it are where it's installed, what it's run with, and which claudes still run.
- What the app opens outside its window, such as a link in your browser, a file in its app or the folder picker: `Desktop`, in `desktop.main.ts`. In a hidden app, it opens nothing.
- Keeping something as JSON: `JsonFile`, in `jsonFile.main.ts`, in a file, and `JsonStorage`, in `jsonStorage.ts`, in the page's storage.
- Drawing a component again once what it draws has changed: `ChangeNotifier`, in `changeNotifier.ts`, which each object that a component draws has one of, and as time passes: `Clock`, in `clock.ts`.

## Services

As the user asked, the page's services are classes that `renderer.tsx` makes once and hands down through React context (see "Classes" in the `coding-style` skill, `.claude/skills/coding-style/SKILL.md` at the repository's root): `PagePerformance`, in `src/services/page-performance/`, `FeaturesInDevelopment`, which features still being built are on, in `src/services/features-in-development/`, `HostStatuses`, how the connection to each host is, in `src/services/hostStatuses.ts`, `HostHealths`, how each host is, in `src/services/hostHealths.ts`, `HostVersions`, the version of each host's host server and the latest one, in `src/services/host-versions/hostVersions.ts`, and `SessionStore`, the sessions as the app has saved them, in `src/services/session-store/sessionStore.ts`; `AccountUsage`, how much of your Claude plan is used, which the chats, the banner over them and Settings' Usage tab share, in `src/services/account-usage/accountUsage.ts`; `HostSignIns`, signing Claude in on each container and host, with Claude Code installed there first, which Add a container, Add a host, the Hosts page and the chats share, in `src/services/hostSignIns.ts`; and the sidebar's `Sessions`, which the main page gets once the sessions are read, in `src/components/sidebar/services/sessions/`. Only `HostStatuses` and `SessionStore` haven't moved yet. Each makes its context with `ServiceContext.create<Service>()` (`src/lib/serviceContext.ts`), which holds nothing outside renderer.tsx's provider, without a union written for it.

## The app's event bus

As the user asked, a message you send in a chat goes on the app's own event bus, and from there a subscriber dispatches it, to claude or to the event bus of the host its session is on. That bus is `AppEventBus.bus` (`appEventBus.main.ts`), one for the whole app. It's in the main process, as only that has a connection to every host. It's the host server's own `EventBus`, so how to publish and subscribe, and what an event's `retention` means, is in "The event bus" in `app/host/CLAUDE.md`, at the repository's root.

How a message gets to Claude, all of it in `src/components/claude-input/lib/message-sender/`, behind `MessageSender`, which the chat's part of the main process sends one through:

1. `MessageSender` checks the message, copies its files, and publishes a `MessageSentEvent`, or for one steered into the turn under way, a `MessageSteeredEvent`.
2. `MessageDispatcher` subscribes to both, and hands the message to `TabClaudeManager` (`src/components/claude-input/lib/tab-claude-manager/`), which keeps every tab's claude (`TabClaude`) and has the chat's answer it, starting one when there's none.
3. That claude runs on a host server, in the container, on the SSH host, or on the local machine, whose host server the app runs itself. So the message goes to that server, marked as one (`ClaudeCli.sendMessage`), which puts it on its own event bus, and a subscriber there has it written to claude (see "How a message gets to Claude" in `app/host/CLAUDE.md`).

- An event never leaves the bus it's published on. When something is for a host, a subscriber here sends it to the host server, which publishes an event of its own.
- A subscriber gets one event at a time, so what can take a while, such as copying a message's files, comes before the message is published. In the subscriber, it would hold up the messages of every other chat.
- A message's run is kept (`ChatRuns`, in `src/components/claude-input/lib/chat-runs/`) before the message is published, so that Stop finds it at once, and the dispatcher then drops a message you've stopped.
- Every event that the bus receives is kept in a store of its own (`AppEventBus.store`), `bus-events.db` in the app's data folder, for the Performance page to list beside those of the hosts (see "The events it has received" in `app/host/CLAUDE.md`). `main.ts` sets the data folder only once it has imported all of the main process's code, so the store asks for it as it needs it.
- Only messages go on the bus, whether you typed them or the app sent them for you, as it does for a task. A queued message goes on it once it's sent. Stop, and your answers to what Claude asks, don't: they go straight to the claude that's at work.

## How each host is

As the user asked, the app knows whether a session would work on each container and SSH host it has, and on the local machine, not only whether it can reach it. Each host checks itself (see "Health checks" in `app/host/CLAUDE.md`, at the repository's root), and the app's main process asks it every 30 seconds for what it last found: `HostHealths`, in `host-healths/`, which has a `HostHealthMonitor` for each host.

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
- When something goes wrong in a chat, it has the host check itself at once: when claude can't start or exits, when nothing comes from the API, or when a turn fails, and again once Claude answers (`HostHealthSignals`, in `src/components/claude-input/lib/tab-claude-manager/tab-claude/`).
- When Anthropic refuses Claude's sign-in in a chat, the host is unhealthy whatever its own checks say, and Claude counts as signed out there, until Claude answers in a chat there, you sign in again, or Anthropic accepts the sign-in after all (see "Signing Claude in" in `app/host/CLAUDE.md`, at the repository's root). claude goes on sending a refused request for minutes, so the second time counts already. The first may only be a token that has expired, which claude renews by itself. `RefusedSignIns` keeps these hosts in a file in the app's data folder, so that one is unhealthy still once the app has been opened again.
