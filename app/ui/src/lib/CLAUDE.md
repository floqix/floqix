# lib

## Logic that only one component uses goes in that component's lib

Prefer keeping JavaScript logic with each component. If something is used in only one component, it goes in the `lib` folder in that component's folder, not this one (see "Where files go" in the repository's `app/ui/CLAUDE.md`).

- The components in a component's folder count as part of it. Logic that several of them use goes in the `lib` folder of the closest component that holds them all, as a component they share would go in its `components` folder (see `src/components/CLAUDE.md`): `attachments.ts`, which the text box and a sent message's files both use, is in `src/components/claude-input/lib/attachments/`.
- A page only lays out components (see `src/pages/CLAUDE.md`), so logic that a page uses goes in the `lib` or `services` folder of the component it's about, not beside the page: the sessions, a service (`Sessions`), are in `src/components/sidebar/services/sessions/`, with the notifications only they use, and their forks in `src/components/sidebar/lib/forks.main.ts`.
- Only what no one component's folder holds goes here, such as `utils.ts`, which shadcn/ui wrote. A service that no one component's folder holds goes in `src/services/`, not here, such as `SessionStore` (`session-store/sessionStore.ts`), which the page and the chat both use.

## One class for each unit of work

As the user asked, the code for each of these is in one folder, behind one public class, so what's in the folder matters only to a change in how that one thing works (see "Abstraction" in the `coding-style` skill, `.claude/skills/coding-style/SKILL.md` at the repository's root). Everywhere else, use the class, and when it lacks something you need, give it a method for that rather than import what's behind it. Where a test, or a hidden copy of the app, has a mock of one in place of the real one, the app gets it from its provider, such as `SshClientProvider` beside `SshClient`, and nothing else names the mock or the real one (see "Mocks" in that skill).

- What the app has a host do: `HostClients`, in `host-clients/`, gives the `HostClient` of a container, an SSH host or the local machine, which has a method for each thing, such as `previewPage`, `makeWorktree` and `startClaude`. Behind it are the connection to the host, reconnecting, the host server's protocol, the host server that the app runs on the local machine itself (`LocalHostServer`), and joining the others through Docker (`LocalContainer`) or SSH (`SshClient`).
- The app's container on the local machine, which Docker runs: `LocalContainer`, in `local-container/`, which sets it up, with a folder mounted in it if you give one, updates it and connects to it. Behind it are the `docker` command, and downloading the container's image.
- Logging in to a container on a remote host or to an SSH host: `SshClient`, in `ssh-client/`. Behind it are the system's `ssh` and its options, the app's key, and the host keys the app trusts. The page has that key's public half from `AppKey`, in the same folder.
- What the app has claude do: `ClaudeClient`, in `claude-client/`, has a method for each thing, such as `sendMessage`, `interrupt` and `setModel`, and tells its listener what claude does. Behind it are the messages in JSON that the two send each other. `OneOffClaude`, in `oneOffClaude.main.ts`, starts a claude for a single question.
- Each claude that the app works with: `ClaudeCli`, in `claude-cli/`, which `ClaudeCliProvider` gives for each thing the app needs one for: the one that's installed, on a host or the local machine, or in an app started with `--mock-claude`, a mock that calls no model (see "The mock claude" in `src/components/claude-input/CLAUDE.md`).
- Whether a session would work on a host: `HostHealths`, in `host-healths/` (see "How each host is").
- Signing Claude in on a host, with Claude Code installed there first: `HostSignIns`, in `host-sign-ins/`.
- The tools the app gives Claude: `AppMcpServer`, in `app-mcp-server/`.
- What you've added to Claude yourself, which Floqix copies to each of your projects: `Customizations`, in `customizations/`, has the one of each part that the app goes through: `ClaudeMcpServers`, for the MCP servers, `ClaudePlugins`, for the plugins, and `FloqixFolders`, for the copies in each project and what a session there gets of them (see `customizations/floqix-folders/CLAUDE.md`). The list of your skills is `Skills`'s, in `skills/`, and for the page, `ProjectCopies`, in `project-copies/`, says how each copy is, and resyncs it.
- Looking for a new version of the app, and installing it: `AppUpdates`, in `app-updates/`.
- Measuring how busy the app and the system are: `BusyMeasures`, in `busy-measures/`.
- Logging each time the page or the main process hung, so that it can be explained afterwards: `HangLog`, in `hang-log/`, whose notes say how to read what it logged.
- Hosts for an app started with `--mock-hosts`, which reaches no real one: `MockHosts`, in `mock-hosts/`, which the mocks of Docker, SSH, a remote host and the browser share. What happens on them, and when, a test says through `MockHostsFeeder`.
- The host server of a mock host: `MockHostServer`, in `mock-host-server/`, which those hosts have, as do the mock of the one on the local machine and the unit tests'. Behind it are how it answers each request, and the claudes it runs.
- The app's own flags, such as `--mock-hosts`: `AppFlags`, in `app-flags/`, which alone reads them from the command line. They tell each provider when to give a mock.
- What the page and the main process send each other: `Bridge`, in `bridge/`, with its channels typed in `bridge.ts`.
- Running the `claude` that's installed, for a chat, a question or one of its commands: `ClaudeCommand`, in `claude-command/`. Behind it are where it's installed, what it's run with, and which claudes still run.
- What the app opens outside its window, such as a link in your browser, a file in its app or the folder picker: `Desktop`, in `desktop/`, which `DesktopProvider` gives. In a hidden app, it's a mock, which opens nothing.
- Keeping something as JSON: `JsonFile`, in `jsonFile.main.ts`, in a file, and `JsonStorage`, in `jsonStorage.ts`, in the page's storage.
- Drawing a component again once what it draws has changed: `ChangeNotifier`, in `changeNotifier.ts`, which each object that a component draws has one of, and as time passes: `Clock`, in `clock.ts`.

## Services

As the user asked, the page's services are classes that `renderer.tsx` makes once and hands down through React context (see "Classes" in the `coding-style` skill, `.claude/skills/coding-style/SKILL.md` at the repository's root). What the page keeps for the app's run is in one of them, never in a static field of a class. These are in `src/services/`:

- `PagePerformance`, in `page-performance/`: what the page measures of its own speed.
- `PageHangLog`, in `page-hang-log/`: has each time the page hung logged, with what you pressed and what showed (see `hang-log/CLAUDE.md`).
- `FeaturesInDevelopment`, in `features-in-development/`: which features still being built are on.
- `HostStatuses`, in `hostStatuses.ts`: how the connection to each host is.
- `HostHealths`, in `hostHealths.ts`: how each host is.
- `HostVersions`, in `host-versions/`: the version of each host's host server, and the latest one.
- `HostSignIns`, in `hostSignIns.ts`: signing Claude in on each container and host, with Claude Code installed there first, which Add a container, Add a host, the Hosts page and the chats share.
- `AccountUsage`, in `account-usage/`: how much of your Claude plan is used, which the chats, the banner over them and Settings' Usage tab share.
- `SessionStore`, in `session-store/`: the sessions as the app has saved them.
- `KnownProjectCustomizations`, in `knownProjectCustomizations.ts`: what Claude would have in each project, as it was last read, which the project's page and a task's share.
- `NewProjectOpener`, in `newProjectOpener.ts`: opening the New project dialog from outside the sidebar.
- `ButtonPresses`, in `button-presses/`: marking the button you press for as long as its press shows, which a filled button's classes draw (see "Colours" in `src/styles/CLAUDE.md`). No component asks for it, so it has no context.

And these are in the `services/` folder of the component they're for:

- `Sessions`, in the sidebar's, `src/components/sidebar/services/sessions/`: the open sessions, which the main page gets once they're read.
- `ClaudeModels`, in the text box's, `src/components/claude-input/components/text-box/services/claude-models/`: the models claude offers, and what each chat's claude works with.
- `KnownCustomizations`, in `src/components/project-page/components/project-skills-tab/services/`: your skills, MCP servers and plugins, as they were last read, for a project's page to list as it opens.

Each of the others makes its context with `ServiceContext.create<Service>()` (`src/lib/serviceContext.ts`), which holds nothing outside renderer.tsx's provider, without a union written for it.

## The app's event bus

As the user asked, what you send in a chat, a message or your answer to what Claude asks, goes on the app's own event bus at once, and stays there until its session is active. Then the session's reader reads it, and it's dispatched, to claude or to the event bus of the host its session is on. That bus is `AppEventBus.bus` (`appEventBus.main.ts`), one for the whole app. It's in the main process, as only that has a connection to every host. It's the host server's own `EventBus`, so how to publish, subscribe, read and acknowledge, and what an event's `retention` means, is in "The event bus" in `app/host/CLAUDE.md`, at the repository's root.

How a message gets to Claude, all of it in `src/components/claude-input/lib/message-sender/`, behind `MessageSender`, which the chat's part of the main process sends one through:

1. `MessageSender` checks the message and publishes a `MessageSentEvent`, which stays on the bus until it's acknowledged.
2. `ConcurrencyManager` makes the session active, right away unless its project is at its limit (see "Which sessions are active"). The session's reader, its `SessionReader`, then reads the message, hands it to `MessageDispatcher` and acknowledges it.
3. `MessageDispatcher` starts the message's run (`ChatRuns`, in `src/components/claude-input/lib/chat-runs/`), for Stop to find, copies its files, and hands the message to `TabClaudeManager` (`src/components/claude-input/lib/tab-claude-manager/`), which keeps every tab's claude (`TabClaude`) and has the chat's answer it, starting one when there's none.
4. That claude runs on a host server, in the container, on the SSH host, or on the local machine, whose host server the app runs itself. So the message goes to that server, marked as one (`ClaudeCli.sendMessage`), which puts it on its own event bus, and a subscriber there has it written to claude (see "How a message gets to Claude" in `app/host/CLAUDE.md`).

- An event is only ever on the bus it's published on. When something is for a host, the app sends it to the host server, which publishes an event of its own.
- Your answer goes the same way, as an `AnswerGivenEvent`. A message goes on the bus whether you typed it or the app sent it for you, as it does for a task. One you've queued goes on it only once Claude is done with the message before it, as you can still edit, move or delete it until then.
- A message steered into the turn under way only passes through the bus, as a `MessageSteeredEvent`, which `MessageDispatcher` subscribes to: its session is active already. A subscriber gets one event at a time, so the message's files are copied before it's published. In the subscriber, that would hold up every other chat.
- Stop doesn't go on the bus. It goes straight to the claude that's at work, or takes your message off the bus while it's still there.
- Every event that the bus receives is kept in a store of its own (`AppEventBus.store`), `bus-events.db` in the app's data folder, for the Performance page to list beside those of the hosts (see "The events it has received" in `app/host/CLAUDE.md`). `main.ts` sets the data folder only once it has imported all of the main process's code, so the store asks for it as it needs it.
- Each time the page or the main process hung goes on the bus too, only to be kept in that store, as nothing subscribes to it (see `hang-log/CLAUDE.md`).

### Which sessions are active

As the user asked, each session has a reader (`SessionReader`) that may read what's on the bus for it only while the session is active, and a concurrency manager (`ConcurrencyManager`), which knows how many of a project's sessions may run, sets which are active. Once one is done or blocked, as when Claude waits on you there, the manager makes it inactive and the next in line active. That one's reader reads all that's on the bus for its session and acknowledges it. What you see of this is in "While a session waits its turn" in `src/components/claude-input/CLAUDE.md`.

- The manager hears from the bus what you send a session and how its state changes, both of which are a `SessionEvent`. It then works out which sessions are active from how things are, not from the event, so one that comes late or twice changes nothing.
- `SessionStatePublisher` publishes each session's state, `running`, `requires_action` or `idle`, which is the one the sidebar shows. It has it from the chat's runs and from the page, as only the page knows that a session goes straight on to the next message you've queued. A host server publishes a state too, on its own bus and as claude says it (see "A session's state" in `app/host/CLAUDE.md`), which leaves out what only the app knows.
- Every message goes this way, whether its project has a limit or not. Without one, the session is active as soon as you send it something.
- An answer that Claude doesn't go on with needs no turn, so it's read at once: a denial, which stops Claude, or one of several that it waits on.
- The bus is in memory alone, so a message that waits on it is saved with its conversation too, and its chat sends it again when the app reopens. The manager keeps the session's place in line until it has.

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
