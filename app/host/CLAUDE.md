# host

What runs on a host, a machine that a project's sessions run on (see "Projects in a container" in `app/ui/src/components/sidebar/components/projects-section/CLAUDE.md`): `packaging/container/Dockerfile` builds the container's image, and `src/` is the host server, its main program. A command the app shows runs `host-server setup` on a remote host, which starts the container there and authorizes the app's key in it (see "Setting a host up"), and the app reaches the host server through the container's own SSH server, with a key of its own, or through docker itself when the container is on the local machine, the one the app runs on. The Dockerfile's comments say why each part is there. As the user asked, what the app shows calls all this the container, never a host, so the server's messages that reach the app do too. On an SSH host, a Linux host where Claude runs directly, as one of its users, a command installs the same host server without the container, and the app reaches it the same way (see "One model for containers and SSH hosts" and "On an SSH host"), so a message that both send names neither. And the app runs it on the local machine too, as a child process of its own, for the sessions there (see "On the local machine").

## Where containers and SSH hosts differ

As the user asked, most of this folder is for both kinds of host, and where they differ, the folders show it, so that a reader sees where the two part: a folder named for what differs, and in it one for each kind, `container/` and `ssh-host/`, with what only that kind has. These are all of them:

| Folder | What differs | `container/` | `ssh-host/` |
| --- | --- | --- | --- |
| `packaging/` | What gets the host server onto a host and starts it there, none of it TypeScript | the image's Dockerfile, and the installer that puts a newer version in place of the image's | the installer, the `floqix` command, claude's browser and the systemd service |
| `src/host/` | The host itself, which `host-server setup` sets up, and what runs the host server there | the app's container, through Docker | a systemd service of the user's, with the environment of their terminal |
| `scripts/` | Checking a change for real, with Docker | `npm run check` | `npm run check:ssh-host` |

Only `site/host.sh`, which an SSH host's command downloads and runs first, is elsewhere, as the website publishes it.

When something else has to differ, follow the same pattern. When it may, and what to ask the user first, is in "One model for containers and SSH hosts".

- Put it in its kind's folder, in the folder for what it's about. If there's none, add one, named for what differs rather than for a kind, at the top of `src/`, or of this folder when it isn't TypeScript, and add it to the table. Do so even when only one kind has anything there, or only one class uses it.
- Keep what both use out of the two folders: beside them, as `scripts/lib/` and `packaging/pack.sh` are, or where it would go anyway, as `sshd_config` is. Nothing in one kind's folder uses what's in the other's.
- Where each kind does the same thing in its own way, an abstract class beside the two folders says what it is, a class in each extends it, and one place picks between them, as `SetupCommandHandler` does for `Host`. Where only one kind does something, a setting that its files in `packaging/` make turns it on, as `HOST_SERVER_LOGIN` does (see `ServerSettings`). What any host could do, such as updating Claude Code (`HOST_SERVER_UPDATE_CLAUDE`), then stays in the class it belongs to, `ClaudeCli`, rather than in a kind's folder. The rest of the code asks which of the two it runs on only to tell the app (see "Which kind of host it is").
- A value that differs, such as a path, is one of those settings, and words that differ go in a table by kind, as what `Protocol.wrongHostKind` says does. Neither needs a folder.

To the code, the local machine is a third kind (`Protocol.HOST_KINDS` in `src/protocol/protocol.ts`). Little is only its own, such as its command, `stdio` (see "On the local machine"), so it has no folder in these. If it comes to need one, name it `local-machine/`, as `Protocol.HOST_KINDS` does.

## The container

Debian, with git, the GitHub CLI (`gh`) and Node, and claude, once the app has installed it (see "Installing Claude Code"), run as a user of its own, `claude`, not root, as is the host server, which starts it. So is the container's SSH server, OpenSSH's, which the host server runs too, on port 2222, once it has authorized an app's key (see `sshd_config`).

As the user asked, Claude can install what a project needs in the container: with `sudo`, the `claude` user runs any command as root, without a password, such as `sudo apt-get update && sudo apt-get install -y <package>`.

- claude itself doesn't start as root, as it then refuses `--allow-dangerously-skip-permissions`, which the app starts each one with so that a chat can switch to Bypass Permissions.
- A managed `CLAUDE.md` in the image, `/etc/claude-code/CLAUDE.md`, which Claude Code loads in each session, tells Claude that it has `sudo`, and that what it installs is gone once the container is recreated.
- That's because it's installed in the container itself, not in a volume. Only what's in the volumes, such as the home folder and `/workspace`, is still there after (see "Building and starting it").

### A folder of the host's

As the user asked, the container can have one folder of its host's mounted, for Claude to work on what's in it, always at `/home/claude/mount` (`MountedFolder`, in `src/host/container/`), which isn't a setting. Advanced in the app's Add a container takes the folder (see `app/ui/src/components/host-setup-steps/CLAUDE.md`), and the container has none unless it's given there.

- Docker takes a mount only as it creates a container, so giving one that's there a folder, another or none, recreates it, which ends the sessions running in it.
- As the user asked, nothing checks that the folder is there until the container is created. Docker then refuses a path that isn't there, on Linux. On Windows, Docker Desktop makes an empty folder there instead, so on the local machine the app looks for the folder first.
- It's for every project in the container, as they share it.
- On a Linux host, the files in it keep their owner's user ID, and `claude`'s is 1000, as the first user's on most systems is. Where the owner's is another, Claude can write there only as far as the files' permissions let others, or with `sudo`, as root. On Windows, Docker Desktop shows the container every file there as one that anyone may write.
- Git refuses a repository that belongs to another user, so the image's git is told to trust those in `/home/claude/mount` (`safe.directory`), and the managed `CLAUDE.md` tells Claude that what it changes there changes on the host.

## The host server

The host server runs claude for the app, each claude a process the app names, and keeps it running whether the app is connected or not, as the app's connection drops whenever the machine it's on sleeps or the network goes down, and as the user asked, a session at work goes on while the app is closed.

- The app reaches it with `host-server connect`, which joins that command's input and output to the server's socket in the container, `/tmp/host-server.sock`: on a remote host, as the one command the container's SSH server lets the app's key run (see "Setting a host up"); on the local machine, with `docker exec -i floqix host-server connect`. Messages go a line of JSON each way, as `src/protocol/protocol.ts` says: the app's requests and their answers, and each process's events.
- The first time an app connects, it asks the server to prove the one-time pairing code the app's command gave setup (`pair`), before it trusts the SSH server's host key (see "Setting a host up").
- The app's Add a container, a step of its New project, reaches a host this way before it adds it, and pairs with a remote one, and the app keeps a connection to each host it has this way, and reconnects whenever it drops (see `HostConnection` in the app's `src/lib/host-clients/host-client/host-connection/`). Each says hello with `Protocol.VERSION` (see `HostServerConnection.open` in `src/lib/hostServerConnection.main.ts`). Of this folder, the app's code imports only types, which Node removes as it loads it, `Protocol`, for that version, `PairingCode`, which checks a host's proof of a pairing code, `Worktrees`, which makes the worktrees of forks on the local machine (see "Forks' worktrees"), `Git`, which it asks about the commits that Claude made there, `FloqixFolder`, which writes the `.floqix` folder of a project there (see "The .floqix folder"), `ProjectScope`, which finds the skills and MCP servers that a project there has of its own, `Folder`, which deletes a folder that can have links in it, `TextFiles`, which reads a file that Claude asks to write on the local machine, and `EventBus`, `BusEvent` and `BusEventStore`, for an event bus of the app's own (see "The app's event bus" in its `src/lib/CLAUDE.md`), and its tests run this server itself (see `testHostServer.main.ts` in `src/lib/test-host-server/`).
- The app names each process after the copy of the app that started it, and as it connects, ends any of its own that nothing in it runs any more. One at work when the app last quit isn't among them, as the app takes it up again as it opens, from its record (see `HostClaudeRecords` in the app's `src/components/claude-input/lib/`), reading its events from the first (see `HostProcessNames` in the app's `src/lib/host-clients/`), leaving alone those of apps on other machines that use the host too.
- Every event of a process, a piece of its output, an error or its end, gets a sequence number, from 1, and is kept in a file of the process's own in `/var/lib/host-server`. After a reconnect, the app asks for the events after the last it has (`attach`), and gets just those, then each as it comes. What the app writes to a process has a sequence number too, so the app can send again what it isn't sure arrived, and the server writes it once.
- The app says which of what it writes is a message to Claude (`message`), and the server puts that on its event bus, to be dispatched to claude from there (see "How a message gets to Claude"). A server from before that ignores `message` and writes the message straight to claude, so `Protocol.VERSION` didn't change for it.
- It runs claude with the arguments and folder the app gives, as the app runs claude on the local machine (see `app/ui/src/components/claude-input/lib/tab-claude-manager/tab-claude/tabClaude.main.ts`), and passes on its output as it is. All it reads in it is the state of claude's session, for the event bus (see "A session's state"). Given no folder, it runs claude in the home folder.
- When the app asks as it starts a claude (`links`), it has the app open the pages that claude opens in a browser, as you're at the local machine, and goes back to claude for that browser (`visit`), which is how the app signs Claude in (see "Signing Claude in"). A server from before that leaves `links` out of its answer, so `Protocol.VERSION` didn't change for it, and an app that finds it missing has claude take a code instead.
- When the app gives it a plugin as it starts a claude (`plugin`), claude starts with that too (`--plugin-dir`): the app's own, whose skills every session has, as the user asked (see `app/ui/plugin/CLAUDE.md`). Claude can't reach the plugin's folder on the local machine, so the request has the text of each of its files, and the server keeps them in a folder beside the process's records, `<name>.plugin`, until the app forgets the process. A server from before that ignores `plugin`, so `Protocol.VERSION` didn't change for it, and claude starts without those skills.
- When the app names copies in the project's `.floqix` folder as it starts a claude (`copies`), claude starts with those skills, plugins and MCP servers too (see "What claude loads from it"), and the server says in `hello` that it does (`loadsCopies`). One from before that leaves this out and ignores `copies`, so `Protocol.VERSION` didn't change for it.
- When the app asks (`install`), it installs Claude Code, running Anthropic's installer as it runs a claude (see "Installing Claude Code"). A server from before that says it has no such method, so `Protocol.VERSION` didn't change for it either, and the app then says where to update it. Only an SSH host is likely to have one, as an older image has Claude Code in it.
- It reads the pages Claude makes for the user to look at, its previews, for the app to show (`previewPage`): only a file whose name ends in `.html` or `.htm`, up to 20 MB. A server from before that rejects it as a method it doesn't have, so `Protocol.VERSION` didn't change for it, and the app says that the host needs updating.
- It says what's at a project's folder (`checkFolder`): a folder, a file or nothing, which New project asks of a project's folder on an SSH host before it adds the project, as claude can't start in one that isn't there (`src/project-folder/projectFolder.ts`). A server from before that rejects it as a method it doesn't have, so `Protocol.VERSION` didn't change for it, and the app then takes the folder as typed.
- It says what a file that Claude asks to write holds now, as text (`readTextFile`), which the app compares with Claude's version to show the user what would change in it, before they answer (`src/text-files/textFiles.ts`, see `app/ui/src/components/claude-input/components/text-box/components/permission-prompt/CLAUDE.md`): up to 5 MB, and only text. The app runs the same code itself for a session on the local machine, so it has to work on Windows and macOS as well. There, it leaves alone a file on another machine that Claude names, such as `\\server\share\notes.txt`, unless Claude works there, as Windows authenticates the user to that machine as it reads one, before they've answered. A server from before that rejects it as a method it doesn't have, so `Protocol.VERSION` didn't change for it, and the app then shows Claude's version with nothing to compare it with, and says that the host needs updating.
- It keeps the `.floqix` folder of each project on its host (see "The .floqix folder"): it makes it and says what it has copies of (`floqixFolder`), writes the copies that the app sends (`copyToFloqixFolder`), deletes those that it names (`removeFromFloqixFolder`), and says how each copy there is now, for the app to tell which are out of sync (`floqixFolderCopies`). The app asks this only of a server that loads the copies (`loadsCopies`). With one from before, it leaves the projects' folders alone, and says that the host needs updating. That goes for version 1.11.0's too, which writes copies that no claude there loads: a skill would seem to be there, and Claude wouldn't have it.
- It says how its host is (`health`), which it finds out by itself (see "Health checks"). A server from before that rejects it as a method it doesn't have, so `Protocol.VERSION` didn't change for it, and the app then knows only whether it can reach the host. One from before it said what each check found leaves that out (`results`), and the app then knows only which checks fail.
- It lists the events that its event bus has received (`busEvents`), for the app's Performance page (see "The events it has received"). A server from before that rejects it as a method it doesn't have, so `Protocol.VERSION` didn't change for it, and the app then lists none of that host's events.
- It updates itself to the latest version when the app asks (`update`), as Update on the app's Hosts page does (see "Updating itself"), and says in `hello` that it can (`updatesItself`). A server from before that leaves it out, so `Protocol.VERSION` didn't change for it, and the app then shows the command that updates it.
- When it stops, as on `docker stop`, as it updates itself, or as the host reboots, it ends every claude, and marks each as lost with it (`lost`). If it's killed instead, the next server marks the ones that were running. The app then says that claude exited as the container stopped, or the host server on an SSH host, rather than which code it exited with.

Its files, in `src/`, where a class's folder holds the classes only it uses (see "A class's folder" in the `coding-style` skill):

- `main.ts`: the `host-server` command, which runs the command it's given.
- `command-handlers/`: those commands (`commandHandlers.ts`), each with a handler in a folder of its own, with its input and output (see "Handlers" in the `coding-style` skill):
  - `serve/`: `host-server`, which serves.
  - `stdio/`: `host-server stdio`, which serves the one app that started it, over its input and output (see "On the local machine").
  - `stopSignals.ts`: the signals that tell either to stop, such as `docker stop`'s, on which it stops once.
  - `appKey.ts`: what's taken as an app's public key, as `setup` and `authorize` are each given one.
  - `connect/`: `host-server connect`, which joins its input and output to the server.
  - `setup/`: `host-server setup`, which sets a host up (see `host/`) with what the app's command gives it, checked (`setupCommandInput.ts`), with the classes only it uses:
    - `pipedInput.ts`: what was piped to a program, as the app's command pipes setup its pairing code.
    - `hostLine.ts`: the line it prints for an app from before pairing.
  - `authorize/`: `host-server authorize`, which authorizes an app's key, as setup runs it where the host server runs.
  - `open-link/`: `host-server open-link`, which hands the server a page that claude opens in a browser (`openedLink.ts`).
  - `run/`: `host-server run`, which runs a program with the user's own environment, as you can on an SSH host to run claude as the app does.
  - `install-service/`: `host-server install-service`, which gives an SSH host's systemd service the unit of the server's files, as the server updates itself.
- `host/`: a host, which is set up for an app by the same steps, whichever kind it is (`host.ts`, the base class), with what can go wrong, said for the person who ran `setup` (`setupProblem.ts`), and what differs from one kind to the other:
  - `container/`: the app's container (`appContainer.ts`), which it starts, or recreates from a newer image or with another folder mounted, and in which it authorizes an app's key, with the classes only it uses:
    - `mountedFolder.ts`: the folder of the host's that the container can have mounted, where it is there, and which path `setup` takes, as the app's page does too (see "A folder of the host's").
    - `setupContainer.ts`: the container that `setup` itself runs in, whose image the app's container is made from.
    - `docker/`: the calls of Docker's API it makes through the socket, each named for what it does, such as starting a container or running a command in one (`docker.ts`), with the classes only it uses:
      - `dockerSocket.ts`: the requests themselves, through the socket, and reading what Docker answers.
      - `dockerFrames.ts`: the frames Docker sends a command's output in, as `docker.ts` reads what `host-server authorize` prints in the container.
      - `triesLeft.ts`: the attempts left at something retried until it works, as `docker.ts` asks Docker whether a command has ended.
    - `interfaces/`: the parts of what Docker says of a container that setup reads.
  - `ssh-host/`: an SSH host (`sshHost.ts`), with the classes only it uses:
    - `systemdService.ts`: the service of the user's that the host server runs as.
    - `loginEnvironment.ts`: the environment that a terminal of the user's has, which the host server takes on as it starts (see "On an SSH host"), as `host-server run` does too.
- `server-settings/`: where the server listens and what it runs with, from its environment (`serverSettings.ts`), with quoting a word for a shell (`shellWord.ts`), which only it uses.
- `server-log/`: the server's log, on stderr (`serverLog.ts`).
- `event-bus/`: the event bus (`eventBus.ts`, see "The event bus"), with the classes only it uses: the queue of events that a subscriber has still to handle (`subscriberQueue.ts`), and the events that stay until they're acknowledged (`unacknowledgedEvents.ts`).
- `bus-events/`: the events that are published on it, each a class that extends `BusEvent` (`busEvent.ts`), with how long one stays on the bus (`retention/`, see "The event bus").
- `bus-event-store/`: the events that a bus has received, on disk (`busEventStore.ts`, see "The events it has received").
- `host-server/`: the host server itself (`hostServer.ts`), which `serve` and `stdio` each make one of, as the tests do, with the classes only it uses:
  - `serverSocket.ts`: the socket it listens on.
  - `connection/`: one connection to it (`connection.ts`): it reads the requests that come in, and sends their answers. With it:
    - `incomingRequest.ts`: a request, read from its line and checked to be one, or an `InvalidRequest` (`invalidRequest.ts`), which says why it isn't.
    - `request-handlers/`: carrying out each request (`requestHandlers.ts`), each with a handler in a folder of its own, with its input and output, such as `start/`, with the hello that has to come first (`handshake.ts`), and a request's params, checked as they're read (`requestParams.ts`). `preview-page/` has the pages Claude makes on the host for the user to look at, read from their files (`previewPages.ts`).
  - `processes/`: the claude processes, their events and their input (`processes.ts`), with the classes only it uses:
    - `browserLinks.ts`: the pages a process opens in a browser, for the app to open, and taking the process their OAuth callback.
    - `listenerAttachment.ts`: a connection attached to a process, as `processes.ts` answers `attach`: where the process has got to, and the start of the connection following it.
    - `inputOrder.ts`: the order that a process's inputs are written in, as a message is ready to write only once the event bus has handed it over (see "How a message gets to Claude").
    - `processFiles.ts`: the files each process is kept in: how it was started, its events, and what it started with, the app's plugin and the config of its project's MCP servers.
    - `event-log/`: a process's events, in its file (`eventLog.ts`), with how it reads the file: where each line ends (`lineReader.ts`), and the text from one place in it to another (`fileRange.ts`).
    - `sessionStatePublisher.ts`: the state of the session a claude works in, read from what it prints and published on the event bus (see "A session's state").
    - `recordingEventBus.ts`: the event bus that the tests here have events published on, which records each.
    - `interfaces/`: the interfaces only these use, such as `Process`.
  - `messageDispatcher.ts`: dispatching each message to Claude that comes in, from the event bus to the claude it's for (see "How a message gets to Claude").
  - `hostHealth.ts`: how this host is, as `health` answers: when the health checks run, and what they last found (see "Health checks").
  - `claude-cli/`: claude, as the server starts it: the one that's installed (`realClaudeCli.ts`), and the mock of it that the tests run (`mock-claude-cli/`), with the base class they share.
  - `claude-installer/`: Claude Code's installer, as the server runs it: Anthropic's own (`realClaudeInstaller.ts`), and the mock of it that the tests run, with the base class they share.
  - `health-checks/`: the health checks: trying each thing (`real-health-checks/realHealthChecks.ts`), and the mock of them that the tests run (`mockHealthChecks.ts`), with the base class they share. With the first:
    - `machine-checks/`: checking the disks (`disk-check/`, with `disk.ts`, how much of one is free) and the memory (`memoryCheck.ts`), in a program of their own (`healthProgram.ts`).
    - `claude-check/`: checking claude, by what it says of its sign-in (`authStatus.ts`, beside the folder), and by connecting to the server it uses (`apiEndpoint.ts`).
    - `programOutput.ts`: what a program that a check runs printed, and how it ended.
  - `host-server-updater/`: what updates the server (see "Updating itself"): the real one (`real-host-server-updater/realHostServerUpdater.ts`), and the mock of it that the tests run (`mockHostServerUpdater.ts`), with the base class they share. With the first:
    - `downloaded-server/`: a version that has been downloaded, which it tries out, then has install itself (`downloadedServer.ts`), with the programs that takes, such as curl, and why one failed (`updateProgram.ts`).
  - `serverEnvironment.ts`: the environment that the programs the server runs get.
  - `recordingConnection.ts`: a connection to the server for `hostServer.test.ts`, which keeps each request with its answer.
  - `interfaces/`: the interfaces only these use, such as `HostServerOptions`.
- `incoming-lines/`: the lines that come in on a stream, put together from the chunks they come in (`incomingLines.ts`): the app's requests on a connection, and what claude prints.
- `project-folder/`: what's at a project's folder (`projectFolder.ts`), as `checkFolder` answers.
- `project-scope/`: the skills and MCP servers that a project has of its own, which Claude Code finds by itself (`projectScope.ts`, see "What claude loads from it").
- `mcp-config/`: JSON that Claude Code keeps MCP servers in, such as a project's `.mcp.json` (`mcpConfig.ts`).
- `text-files/`: what a file that Claude asks to write holds (`textFiles.ts`), as `readTextFile` answers.
- `protocol/`: the messages that the app and the server send each other (`protocol.ts`), which the app imports too, with their interfaces, such as `Requests`, in `interfaces/`.
- `refusal/`: the error a request is rejected with, saying why (`refusal.ts`), which the request handlers, `processes.ts` and `worktrees.ts`, among others, throw.
- `git/`: running git, and what it says of a repository (`git.ts`), with its errors (`gitError.ts`). Run git through it alone, never with a `spawn` of your own in a project's folder: Windows would run a `git.exe` that the project brought along in place of Git, so it starts git in the home folder, and has it go to the project itself (`-C`).
- `worktrees/`: the git worktrees of forked sessions (`worktrees.ts`, see "Forks' worktrees"), with the classes only it uses:
  - `filesCommit.ts`: the commit that takes the files of a session's worktree to its fork's.
  - `forkNames.ts`: the names to try for a worktree, `fork-1`, `fork-2` and so on.
- `folder-files/`: the files of a skill's or a plugin's folder, yours or a copy (`folderFiles.ts`).
- `copy-hash/`: the hash of what a copy holds (`copyHash.ts`).
- `own-customizations/`: the skills and MCP servers that claude has in a project without the copies (`ownCustomizations.ts`).
- `floqix-folder/`: a project's `.floqix` folder (`floqixFolder.ts`, see "The .floqix folder"), with the classes only it uses:
  - `folderCopies.ts`: the copies of skills, or of plugins, a folder each.
  - `mcpServerCopies.ts`: the copies of MCP servers, in its `.mcp.json`.
  - `skill-links/`: the links that have claude load copies of skills, all of a folder's (`skillLinks.ts`), and those of one project there (`projectSkillLinks.ts`).
  - `copyIds.ts`: the ID that a copy goes by.
  - `copyRecords.ts`: what was last written as each copy, when, and which apps have it there, in its `copies.json`.
  - `writeProblem.ts`: why the system wouldn't write a file there, in plain words.
- `test-helpers/`: what the tests share (see "Working on the server").
- `folder/`: a folder on disk that can have links in it, which it deletes without what they lead to (`folder.ts`, see "On the local machine").
- `folder-paths/`: which paths in a folder the app may name (`folderPaths.ts`), so that nothing is written outside it.
- `folder-locks/`: doing one thing at a time in a folder, whoever asks for it (`folderLocks.ts`).
- `replacement/`: putting a file or a folder where another was, whole (`replacement.ts`).
- `ssh-server/`: the host server's own SSH server (`sshServer.ts`): running it, authorizing an app's key on it, and whether it's listening. With it, the classes only it uses:
  - `sshKeys.ts`: its host key, and the apps' keys it authorizes.
  - `sshPidFile.ts`: its PID file, which is there while it listens on its port.
  - `tcpPort.ts`: whether a port of the host is free for it.
  - `testHostKey.ts`: the host key that the tests of pairing give it.
- `pairing-code/`: a one-time pairing code, such as an app's command has: what's one, and the proof that a host knows it, which the app works out too, to check it (`pairingCode.ts`).
- `pairing-codes/`: those that apps' commands leave on this host, and proving one, as `pair` asks (`pairingCodes.ts`).

## The event bus

As the user asked, a part of the host server that has something to tell others publishes it on an event bus (`EventBus`, in `src/event-bus/`), as an event, and every part that subscribes to its kind gets it. Publishers and subscribers know nothing of each other, only of the bus and the events. Each kind of event is a class in `src/bus-events/` that extends `BusEvent` with its own details. So far there are three: `MessageReceivedEvent`, that a message to Claude has come in, which `MessageDispatcher` subscribes to (see "How a message gets to Claude"), `ProcessEventLostEvent`, that an event of a process couldn't be kept, which `HostHealth` does (see "Health checks"), and `SessionStateChangedEvent` (see "A session's state"), which nothing does yet. The user wants the statuses of pull requests and commits, and notifications, to work through the bus later. Each project's concurrency limit already does, through the app's (see "Which sessions are active" in `app/ui/src/lib/CLAUDE.md`).

- The server has one bus, which `HostServer` makes and hands on to what publishes or subscribes, through its constructor. So it's the same in a container, on an SSH host and on the local machine.
- The app has one too, in its main process, made from the same classes, so what's here holds for that as well (see "The app's event bus" in `app/ui/src/lib/CLAUDE.md`). An event is only ever on the bus it's published on: what's for a session on a host, the app sends to the server there, which publishes an event of its own.
- To publish, call `eventBus.publish(new SessionStateChangedEvent(…))` where it happens. It returns before any subscriber has the event. For a new kind, write its class, named for what happened.
- To subscribe, call `eventBus.subscribe(SessionStateChangedEvent, async (event) => …)`, which gives back the function that unsubscribes. A subscriber to a class gets the events of the classes that extend it too, so one to `BusEvent` gets them all. When a subscriber needs several kinds in the order they were published, have it subscribe once, to a class they all extend, as each subscription has a queue of its own.
- That queue (`SubscriberQueue`) hands over one event at a time, in the order they were published, and waits for the promise the handler returns. So a slow subscriber holds up only itself, and one that fails on an event has that logged and gets the next. One whose promise never settles gets no more, while its queue grows, so put a time limit on what a handler waits for, such as a request to GitHub.
- As the user asked, each event has a property that says what removes it from the bus, its `retention`, a class of `src/bus-events/retention/` for each kind, which carries out what the bus does differently for it:
  - `NoRetention`, retention none, the default, is for an event that only passes through. All who are subscribed as it's published get it, and it's gone once they have handled it, or at once when there's no one. So a subscriber doesn't get what was published before it subscribed, and one that has to know how things stand finds that out itself as it starts.
  - `UntilAcknowledgedRetention`, until acknowledged, is for an event that stays until it's acknowledged, however long that takes. As the user asked, reading it doesn't remove it: every subscriber to its class gets it, those that subscribe later too, and `eventBus.read(eventClass)` gives those of a class that are still there, in the order they were published. It goes only once whoever it's for calls `eventBus.acknowledge(event)`, so what can't be handled yet waits on the bus, and one that failed to handle it leaves it there for the next. The others pass it over if their turn at it comes after that (see `UnacknowledgedEvents`). An event's class sets it with `override readonly retention = new UntilAcknowledgedRetention()`.
- Acknowledge an event as you take it, before you wait for anything, so that nobody else reads it meanwhile and does the same with it. One that nobody acknowledges stays on the bus for as long as the program runs, so whoever publishes one has to see to it that something does, such as when what it was for is deleted.
- The user says which events stay until they're acknowledged. So far, that's what you send a session, which waits on the app's bus until the session is active (`SessionInputEvent`), so leave a new one at `NoRetention` unless they've said otherwise.
- The bus is in memory alone, so whatever hasn't been handled when the server stops is lost, whatever its `retention`. Only a record of it stays (see "The events it has received").
- The user asked whether it should have a thread or a child process of its own, so as not to block. It doesn't, and runs on the server's own event loop. The host server is already a process apart from the app's, handing an event over takes microseconds, and subscribers mostly wait, as for GitHub to answer, which blocks nothing. Node's documentation says that threads "do not help much with I/O-intensive work" (https://nodejs.org/api/worker_threads.html), and an event sent to one arrives as a plain object, without the class that subscribers go by. The whole server does wait while a handler computes, so one with a lot to compute does that in a worker thread or a child process of its own.

### The events it has received

As the user asked, the app's Performance page lists every event that each bus has received, the app's own and every host server's: its type, whether it's still on the bus, when it was received and when it was removed, and its metadata, the details that its class has, as JSON (see "Events" in `app/ui/src/components/performance-monitor/CLAUDE.md`). A bus forgets an event as it removes it, so each has a `BusEventStore`, which keeps them in an SQLite database, `bus-events.db`, in its program's data folder. The server's answers `busEvents` with the newest of them, and the app reads its own itself (`AppEventBus.store`).

- The bus tells the store of each event it receives and removes. The store isn't a subscriber: one of those isn't told when an event is removed, and gets only what's published once it has subscribed.
- An event's `type` is its class's name, and its metadata is what its class's `metadata()` gives: the fields it adds to `BusEvent`'s, unless it says otherwise. So a new kind of event is in the list without a change here. Have its class override `metadata()` when a field isn't data, such as the app's client of a host in `MessageSentEvent`, or would be hard to read, such as the line of JSON in `MessageReceivedEvent`.
- What the metadata has goes to the app and stays on disk: never put a secret in it, such as a token. The store keeps only the first 1,000 characters of each string, and of an image in a message, none of its bytes, and says how long each was, as a message to Claude can take megabytes, and the app gets the metadata of every event it lists.
- Nothing is deleted from it yet, as the user wants to work out themselves how old events go. So an event outlasts what it's about: the start of a message stays there once you've deleted its session. An event is about 200 bytes, so a million take about 205 MB, and a message's takes up to a few kilobytes.
- An event leaves the bus once all its subscribers have handled it, or have failed to, and at once when it has none, as a `SessionStateChangedEvent` does here so far. One that stays until it's acknowledged leaves it then. Those still on the bus when its program stops leave it then. When the program is killed, no one knows when they did, so they have no time (`removedAt`).
- `node:sqlite` is part of Node, so this needs no package (see "Working on the server"). It works on the program's own event loop, which waits less than a millisecond for each event, as a write only goes to the system's cache: after a power failure, the last events may be missing. A write that fails, as on a full disk, goes to the server's log, or to what the app prints, and the bus passes the event on all the same.
- The app asks for the list as you open the tab and each time you press Refresh there, with the revision of the one it has (`seen`), and gets a list only when there's another. An older app asks every second while the tab is open. So a list that hasn't changed has to stay cheap to tell, however many events there are: `revisionOf` reads only the ends of the table.
- Two copies of the app can share a data folder, which has the app's database and, in `host-server/`, that of the host server on the local machine (see "On the local machine"). So two programs can write to one at once. The app and that host server have one each, as a program that opens a database takes the events still on the bus there for what a killed program left.

### How a message gets to Claude

As the user asked, each message they send goes through two event buses, and a `MessageDispatcher` dispatches it from each: from the app's, where it waits until its session is active (see "The app's event bus" in `app/ui/src/lib/CLAUDE.md`), to the host server that the session's claude runs on, and from the server's, to that claude. So it goes the same way in a container, on an SSH host and on the local machine:

1. The app sends the message as it sends all it writes to a claude, with a sequence number, but marked as a message (`write` with `message`).
2. `Processes.receiveMessage` takes it, once however often the app sends it, refuses it when that claude has exited, and publishes a `MessageReceivedEvent`. The app gets its answer then.
3. `MessageDispatcher` has it written to its claude (`Processes.writeMessage`).

- Only messages go through the server's bus. What else the app writes, such as Stop, your answers to what Claude asks and the end of the input, goes to claude at once, but never ahead of a message that came before it: `InputOrder` writes a process's inputs in the order of their sequence numbers. Otherwise Stop, pressed right after a message, would reach claude before it, and Claude would work on.
- So a message that nothing dispatches holds up all that the app writes to that claude after it. Whatever makes a `Processes` that messages come to, as `HostServer` does, has to make a `MessageDispatcher` on the same bus, before an app can connect.
- Another part can subscribe to `MessageReceivedEvent` too, and claude gets each message all the same, as the event only passes through (its `retention` is `NoRetention`).

### A session's state

`SessionStatePublisher`, in `src/host-server/processes/`, publishes a `SessionStateChangedEvent` each time the state of the session that a claude works in changes: `running`, `requires_action`, while Claude waits for the user, `idle`, or `exited`, once that claude has exited. The first three are claude's own names. The app publishes one of its own on its bus, as the sidebar shows the session (see "Which sessions are active" in `app/ui/src/lib/CLAUDE.md`).

- claude says the state in its output, in `session_state_changed` messages, when `CLAUDE_CODE_EMIT_SESSION_STATE_EVENTS` is set (see https://code.claude.com/docs/en/env-vars), which the server does for each claude it starts. The messages reach the app with the rest of the output, and it passes over them, as the versions released before this do. The commands Claude runs inherit the variable, so a `claude -p --output-format stream-json` among them prints these too.
- To claude, a session is idle once its turn is over, even while a command runs on in the background. Here it's still running then, as it is in the sidebar, where the user asked for that (see the app's `src/components/sidebar/components/session-list/components/sidebar-tab/CLAUDE.md`), until claude's `background_tasks_changed` messages list nothing more, after which claude says its state again. What they mark as `ambient` is Claude Code's own work rather than the session's, and doesn't count.
- A session can go on after `exited`, in another claude that the app starts for it. That one's events have the same session ID, the name of its own process, and no state before the first.
- A claude that never says a state, such as one that signs Claude in, publishes nothing, and nor does Claude Code's installer.
- It takes Claude Code 2.1.203 or later. An SSH host's may be older: from 2.1.83, it says the state but not what runs in the background, so a session is idle while a command runs on there, and before that it says neither, so nothing is published.

## Forks' worktrees

As the user asked, the app forks a session by one rule wherever it runs: when the session's folder is in a git repository, the fork gets a git worktree of its own, and otherwise it only forks the conversation, and works in the same folder. `Worktrees`, in `src/worktrees/`, is where that rule is, and where the worktrees are made and removed. What a fork gets is in `app/ui/src/components/claude-input/components/message-list/components/turn/components/reply-actions/CLAUDE.md`.

- The host server makes and removes the worktrees of sessions on its host, as the app asks it to (`makeWorktree` and `removeWorktree`), and answers once git is done, going on with other requests meanwhile. A server from before that has neither method, so `Protocol.VERSION` didn't change for them, and the app then says in Fork's tooltip where to update it (see `HostClient.makeWorktree` in the app's `src/lib/host-clients/host-client/`).
- The app runs the same code itself for sessions on the local machine (see `forks.main.ts` there), from this folder, or from the copy of it that its installers carry. So it has to work on Windows and macOS as well, and its messages, which Fork's tooltip shows, don't say where the session runs.

## The .floqix folder

As the user asked, every project has a `.floqix` folder, with copies of the skills, plugins and MCP servers that the user has added, but for those they've turned off in the project, and a `CLAUDE.md` that says not to modify it. When the app copies what is in "Copies in each project" in `app/ui/src/lib/customizations/floqix-folders/CLAUDE.md`. `FloqixFolder`, in `src/floqix-folder/`, is what's written there, the same in a container, on an SSH host and on the local machine:

| In the folder | What it is |
| --- | --- |
| `CLAUDE.md` | Says not to modify the folder, as Floqix updates it and overwrites what's changed there. |
| `.gitignore` | Has git ignore the whole folder, itself too, so a project's `git status` stays as it was, and a token in an MCP server's settings is never committed. |
| `skills/<name>/` | A copy of each skill's folder, by its folder's name. |
| `plugins/<ID>/` | A copy of each plugin's folder, by its ID, such as `code-review@claude-plugins-official`. |
| `.mcp.json` | The MCP servers, each as Claude Code's settings have it, under `mcpServers`. Only the user can read it, as it can hold a token, except on Windows (see below). |
| `links/<hash>/` | For each project in the folder, links to the copies of the skills that its claudes load (see "What claude loads from it"). |
| `copies.json` | For each copy, by its ID, such as `skills/deploy`: its hash as it was last written, when that was, and the IDs of the apps that have it there. Only the user can read it, as a hash can give away a short token, except on Windows. |

- The host server writes it for a project on its host, and the app runs the same code itself for a project on the local machine, as it does `Worktrees`, so it has to work on Windows and macOS as well.
- The app writes there by itself as you open it, so a repository from someone else mustn't be able to have it write anywhere else. It refuses a folder that's a link, puts a new file or folder in place of a link rather than follow it (`Replacement`), and checks the name of each copy and the path of each file (`FolderPaths`).
- The folder has to be Floqix's own. One that came with the project's repository is refused, which is one that git has files of (`Git.tracks`), as git ignores Floqix's: Claude would load what's in it as the user's, so it would run an MCP server that someone else put there under the name of one of theirs, without Claude Code asking first. Where git fails, as it does once the repository's index is corrupted, it can't tell, so the folder is refused then too, with what git says.
- What's in the folder counts only while `copies.json` has a record of it, and a record only for the apps that it names (`CopyRecords`). A project from someone else's machine can bring their `.floqix` folder along without git having files of it, as in a zip file, with their copies and the records of them. An app finds none of its own there, so it writes the user's. What it doesn't write over stays where it is, as another app's claude may still run a plugin from there, but no claude of this app's loads it.
- Each app has an ID of its own, made at random and kept in its data folder (`InstanceId` in `app/ui/src/lib/app-instance/`), which it gives with everything it asks of a folder. Several apps can have one copy, as the user's on two machines that share an SSH host do. Each then goes by what any of them wrote there last, and once one of them has it turned off, it stays for the others. So one that only an app no longer in use still has stays in the folder for good, and nothing loads it.
- Version 1.11.0, the first with the folder, gives no ID, and its records name no app. To a later version, the copies it wrote are nobody's, so that one writes the user's anew in their place, once, over any that they had changed there. An app that's still at 1.11.0 works with a newer host server all the same: it's answered with every copy that has a record, whichever app wrote it, and the copies it writes stay those of the apps that had them.
- A folder that was the app's own once stays so, as its records still name the app. When a project goes to someone else with its `.floqix` folder in it, and their version of it then takes the place of the user's, their copies count as the user's, out of sync, until they're resynced or the project is added anew.
- git is asked that of every project that the app has, whoever made it. So it answers for a repository that another user owns, as one mounted into a container can be, and starts no program that the repository's config names (`core.fsmonitor`). git's own releases before 2.38 don't take `safe.directory` from the command line, though Ubuntu 22.04's 2.34 does. With one that doesn't, the `.floqix` folder in another user's repository is refused until the user has git trust that repository, as what git says tells them to.
- What keeps others from reading `.mcp.json` and `copies.json` is their mode (`0o600`), which restricts nothing on Windows: there, whoever may read the project's folder may read them too. In a folder in the user's home folder, that's only the user and administrators. But every account on the machine may read a folder made at the top of a disk, such as `C:\dev`, unless the user has changed that, so each can read a token in an MCP server that's copied there. Restricting a file on Windows takes `icacls`, which only Windows has, so whether to is for the user to say (see "Operating systems" in `app/ui/CLAUDE.md`).
- The app has the copies of what's turned off in the project deleted, with their records and links (`remove`), but for those that another app has there too. A plugin that a claude still runs with stays, as that claude runs its hooks from there, and so does a copy that can't be deleted, as on Windows while a program has a file of it open, until the app asks again, as it does each time it fills the folder.
- The app tells whether a copy is the same as the user's own by a hash of what it holds (`CopyHash`), which it works out for theirs and the server for the copy, with the same code. The record in `copies.json` tells why one isn't: when the copy no longer has the hash it was written with, it was changed in the project, and otherwise theirs has changed since.
- What's no part of a skill or a plugin isn't copied, nor in the hash, as the copy would otherwise be out of sync each time it changes (`FolderFiles`). That's a repository's `.git`; the `.floqix` folder of a skill that's a project too, with its own copies, and in its `.claude` folder the worktrees and `settings.local.json`; what Claude Code keeps in an installed plugin's folder, `.in_use`, with a file for each session that has the plugin loaded, and `.orphaned_at`, once another version is installed; and `.DS_Store`, `Thumbs.db`, `desktop.ini` and `__pycache__`. The hash also leaves out whether a file is executable, as every file is on a Windows drive in WSL.
- Nothing but the copies, their record, the links to them, the note and the `.gitignore` is ever replaced or deleted in it. On an SSH host, the server itself is in `~/.floqix` (see "On an SSH host"), which is the project's folder too when it works in the home folder. So give a new kind of copy a name that isn't `bin`, `data`, `node` or `server`.
- A copy that's interrupted is never there by halves, so the app sees that it's missing the next time it looks, and writes it again. What it had got to can stay beside it, as a folder whose name starts with `.partial-`. When a new copy can't be put in place of an old one, as on Windows while a program has a file of the old one open, the old one stays.
- What's asked of a folder is done one thing at a time (`FolderLocks`). Two apps connected to one host can ask at once, and each would otherwise write `.mcp.json` and `copies.json` without what the other was adding or removing. Only a claude that starts doesn't wait for that, so each of those files goes over the one there in one step (`Replacement`): were the old one moved away first, a claude that starts just then would find no record, and load none of the copies.

### What claude loads from it

Claude loads nothing from the folder by itself. As the app starts a claude in the project, it names the copies that claude is to load (`copies`), and `FloqixFolder.argsToLoad` gives the arguments that have it do so, which go before the app's own:

- **Skills:** `--add-dir <project>/.floqix/links/<hash>/.floqix`, as claude loads the skills in the `.claude/skills` of a folder it's given that way. That one has a link to each copy to be loaded, and to no other (`SkillLinks`). The links are in the project rather than with each claude's files, as Claude goes on using the path it loaded a skill from when another claude takes the conversation up. A claude that runs watches them, so within seconds it has the skills that the last of the project's to start has. Where claude has another skill by the same name, it lists the copy as a second one, by the name of the folder it's given, such as `.floqix:deploy`.
  - Each project has links of its own, in a folder named for a hash of the app's ID and the project's. Two projects can be in one folder, as for the front end and the back end of one repository, with other skills on in each, and two apps can have a project there: with one set of links, a claude that starts for one would take skills from those that run for the others.
  - `--add-dir <project>/.floqix/skills`, the folder of the copies, comes with it. Before Claude reads a file, claude looks at where the links on its path lead, so without it, a claude that works outside the project's folder, as in a fork's worktree, asks the user before Claude reads a file that comes with a skill.
- **Plugins:** `--plugin-dir` with the folder of each.
- **MCP servers:** `--mcp-config` with a file that has the config of those alone, `<name>.mcp` beside the process's records, until the app forgets the process. Of two servers with one name, claude takes the last it's given, so the app's own stays, and one it's given comes before one that it finds by itself.

- claude 2.1.357 did all three, on Windows and in the container, and passed over a server whose config it couldn't read.
- What claude has there by itself comes before a copy of the same name, which isn't loaded (`OwnCustomizations`): the project's own skills and MCP servers, and those that the user claude runs as has set up in Claude Code there. An MCP server that they've set up on a host is for that host, where the copy of one from their Windows machine may run a command that isn't there.
- A project can be in a folder of its repository, such as `packages/web`, so its own are those in the folders above it too, as far up as claude looks (`ProjectScope`): for skills to the repository's root, or without a repository to the home folder, and for MCP servers all the way.
- Which copies to name is up to the app (see "What Claude has in a project" in `app/ui/src/lib/customizations/floqix-folders/CLAUDE.md`). What the folder has besides them isn't loaded, such as the copy of something the user has since removed, or one that another app wrote, and nor is a copy that isn't there, or has no record.
- `argsToLoad` doesn't check that the folder is Floqix's own (see above), as asking git takes a moment, and `start` starts claude at once, before a request to end it can come in. So the app has it checked first, with `floqixFolder`, for each claude it starts, and names nothing when that was refused, or while it has had no answer yet. Named nothing, the server leaves the folder alone.
- When the copies can't be loaded, as when the disk is full, claude starts without them, and the server's log says why.

## Health checks

As the user asked, the app knows whether a session would work on a host, not only whether it can reach it. Each host checks itself, every five minutes and at once when something goes wrong in a chat there, and the app asks each for what it last found. Whether a host answers at all, and what a chat runs into there, are for the app to find out (see "How each host is" in `app/ui/src/lib/CLAUDE.md`).

The checks are the same in a container and on an SSH host:

- `claude`: `claude auth status` says that it's signed in, and the server that claude uses, Anthropic's, or the proxy or gateway it's set to go through, accepts a connection.
- `disk`: the disks of the home folder, `CLAUDE_CONFIG_DIR` and the server's records have 1 GB and 1% of their inodes free, and a file can be written among the records and in the temporary folder. That one only has to take the file, as many systems keep it in memory, where it's never big.
- `memory`: 256 MB is left, of the machine's, or of what the container may use. Only Linux says, so it isn't checked on the local machine.
- `process`: a program can start and end. It's the one that checks the disks and the memory, so that a disk that hangs never hangs the server.

The server answers `health` with the names of those that fail (`failed` in `src/protocol/interfaces/HealthReport.ts`), and with what each found (`HealthCheckResult`, in `src/protocol/interfaces/`), which a host's page in the app shows (see `app/ui/src/components/hosts-page/CLAUDE.md`):

- `claude` comes to three results there: `claude-code`, that it's installed and says whether it's signed in; `sign-in`; and `api`, that the server it uses accepts a connection.
- A result has what the check measured, such as how much of the disk is free, and when it failed, a kind of problem, for the app to put in its own words, and why, in the server's. The app has no words for a failure that no kind names (`not-working`), such as a program that couldn't start, so it shows the server's.
- The disk's is of the one with a problem, or else of the one with the least free.
- A check that couldn't be tried has no result, such as `sign-in` where there's no Claude Code, or `disk` when no program can start. So a missing result never means that the check passed.

How it goes:

- As the user asked, no check sends Claude a message to find out why claude doesn't work: they say no more than what each ran into. That goes to the server's log too, once each. So they can't tell whether Anthropic accepts the sign-in, as `claude auth status` reads the one that's saved. A chat can, and so can the app, which asks as you open the Hosts page or reconnect (see "Signing Claude in").
- Don't add a check that uses the sign-in, such as one that asks for the usage: claude renews one that's about to expire, and until Claude Code 2.1.352, stopping it as it did could sign the host out. For the same reason, the server never stops a `claude auth status`, however long it takes, nor does the app the claude it asks for the usage.
- The checks run in rounds, while an app that has asked is connected. A round that fails is tried again after five seconds, and counts once three in a row have failed, so that a blip changes nothing. While the host is unhealthy, there's one a minute, and one that passes puts it right.
- A round that the app asks for (`now`) counts by itself. The server also has one run, once a minute at most, when it can't store an event of a claude (`ProcessEventLostEvent`), as on a full disk, as the chat only goes quiet then.
- `health` is answered at once, with what was last found, whatever the checks are doing. So when no answer comes, the server hangs, or it's gone.

## One model for containers and SSH hosts

As the user asked, a container and an SSH host are set up, connected to and updated the same way, by the same code, which diverges only where it's absolutely necessary. One command, run on the host, sets up the host server, which runs an SSH server of its own, on a port of its own, 2222 unless it's another, and authorizes the app's key there for `host-server connect` alone. The app doesn't go through the host's own SSH server.

What differs, and why it can't be shared (where each is in the code is in "Where containers and SSH hosts differ"):

- **How the host server gets there.** The container's image has it, with its Node. An SSH host has neither, so `site/host.sh` and `packaging/ssh-host/install.sh` download both (see "On an SSH host"). Each kind updates itself from the same files, by the same steps, with an installer of its own to put them where they go (see "Updating itself").
- **What keeps it running.** Docker's restart policy, or a systemd service of the user's. Each kind is a class that extends `Host`, which has the steps that both take: `AppContainer` and `SshHost`.
- **Whose user, files and environment Claude has.** The container's own, or yours, with what a login of yours sets (`LoginEnvironment`). `floqix`, the user the app logs in as on both, is a second name for the `claude` user in the image, and on an SSH host for you, which takes `sudo` to add.
- **Which ports it can listen on.** Docker publishes any. On an SSH host the SSH server runs as you, so it takes none below 1024.
- **Which of the host's folders Claude can reach.** A container has only what's mounted in it, so Add a container takes a folder to mount (see "A folder of the host's"). On an SSH host, Claude works in the host's own folders, so there's nothing to mount, and Add a host doesn't ask.
- **Claude Code's updates.** The host server updates it in the container. On an SSH host it's the user's own, so it leaves it alone.

When you design or change anything here:

- Write it once, in what the two share: `setup`, `authorize`, `SshServer`, `PairingCodes` and `sshd_config`, and in the app, `HostSetupSteps`, which sets either up. What differs in `packaging/ssh-host/floqix` and the Dockerfile is only what they set in the server's environment (see `ServerSettings`).
- Before you add another difference, say what makes it impossible to share, and ask the user. Write each they agree to here, with why, and put it in a folder for its kind, as "Where containers and SSH hosts differ" says.

## Setting a host up

This is how a container is set up; what differs for an SSH host is in "On an SSH host". As the user asked, setting a host up takes one short command, the same on Linux, macOS and Windows, with the work in the image, which the app's Add a container, a step of its New project, shows for a remote host with the app's own public key and a one-time pairing code in it (see `ContainerCommand` in the app's `src/lib/host-kind/container-kind/`):

```sh
echo 3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5 |
  docker run -i --rm --pull always -u root -v /var/run/docker.sock:/var/run/docker.sock \
  ghcr.io/floqix/floqix setup "ssh-ed25519 AAAA… floqix-app"
```

It's one line, which bash, zsh, PowerShell and cmd all take as it is. On Linux, Docker runs through `sudo` in it, and it installs Docker first if it isn't installed. It needs nothing of the host but Docker: no administrator rights on a Windows host, and nothing on the host's own system changes but its containers. On the local machine there's nothing to run: the app creates the container itself, as the `docker run` in "Building and starting it" does (see `LocalContainer` in the app's `src/lib/local-container/`).

- `setup` runs in a container of its own, from the latest image, which `--pull always` downloads each time, as root, with Docker's socket, which it runs Docker through as the `docker` command would.
- It starts the `floqix` container as the `docker run` in "Building and starting it" does, with its SSH server published on port 2222, or on the port the app was given, which the command sets with `-e FLOQIX_PORT`. A `floqix` container that's there already stays as it is, if it's from this image with the port published; otherwise it's recreated, keeping its volumes, the folder it has mounted, and what it was given with `-e`, such as a token for Claude. The new container is created before the old one stops, and starts before that goes, so when it can't be created, as when there's no folder to mount, the old one never stops, and when it can't start, as when the port is already in use, the old one starts again as it was. Setup then says what to do.
- `setup "<key>" --mount "<folder>"` has the container mount that folder of the host's (see "A folder of the host's"), and recreates one that has another or none. With nothing after `--mount`, it has none, and without `--mount`, it keeps the one it has, as the commands of apps from before it do. It's an argument, where the port and the container's name are environment variables, so that an image from before it refuses the command, rather than set the container up without the folder.
- It authorizes the app's key, with `host-server authorize` in the container, which keeps the keys authorized before, one for each machine whose app adds the host, and says the container is ready, and which port the app connects to the Floqix server on. As the user asked, it doesn't call that an SSH port, which reads as port 22. The app then connects by itself, at the address and port it was given, which setup doesn't guess: behind NAT or a firewall, only the user knows what reaches the host.
- The pairing code comes in on setup's stdin, which `docker run -i` hands it, rather than as an argument, which anyone on a Linux host could read as the command runs. Setup hands it to `host-server authorize` in an environment variable (`FLOQIX_PAIRING`), which no one else on the host can read either, and authorize keeps it for the app's key, beside the SSH server's keys, before it authorizes the key. The first time the app logs in, trusting the host key the server shows, it asks the host server to prove the code (`pair`), for a nonce of the app's own: an HMAC of the nonce and the server's host key, keyed with the code (`src/pairing-codes/`). The app checks the proof against the host key ssh showed it, and only then trusts that key, and it alone there. Something answering in the server's place has neither the code nor the server's host key, so it can't make the proof. The server spends the code as it proves it, and the code expires 15 minutes after it kept it, so a code read later, as from a shell's history, is of no use.
- The commands of apps from before pairing pipe setup no code, and run it with `-e "FLOQIX_NAME=$(hostname)"`, the host's hostname, which a container can't see. For them, setup prints the line they take back, as it did: `claude@<hostname>:2222,<public IP address>:2222` and the SSH server's host key, the address from `https://checkip.amazonaws.com`.
- `FLOQIX_CONTAINER` and `FLOQIX_PORT` name the container and its port on the host in place of `floqix` and 2222, as `scripts/container/check.ts` sets them, and `FLOQIX_PORT=0` takes any free port.
- In a cloud, such as on AWS, the app reaches the host only once its firewall allows inbound connections on the port, as an AWS security group does.

The SSH server (`sshd_config`, `src/ssh-server/`):

- As the user asked, the app logs in as `floqix`, as it does on an SSH host (`SshClient.USER` in the app). In the container that's a second name for the `claude` user, with the same user ID, as the server runs as `claude`, not root, so it can log in no one else. On an SSH host it's one for the user in the same way. It takes `claude` too, which apps from before that log in as, and which the lines of the containers they added have. The host server starts it only once a key is authorized: until then, it accepts no SSH connections.
- It accepts keys alone, and an authorized key runs `host-server connect` and nothing else, which the config says (`ForceCommand`) and so does each key's line in `authorized_keys` (`restrict` and a `command`): no shell, no other command, no terminal, no forwarding of any kind, no sftp.
- It starts only once no other program has its port, which it looks for each second, as on an SSH host another program can take the port first while the host boots. On its own, sshd would start all the same when that program has the port on IPv4 alone, and listen on IPv6. sshd writes its PID file, `ssh/sshd.pid` in the server's data, once it listens on the port, so that `authorize` and `setup` can tell this server from another program that answers there, and setup then says that the port is in use.
- Its host key and the keys it authorizes are in `/var/lib/host-server/ssh`, in the `floqix-server` volume, so they stay when the container is recreated, and on an SSH host in `~/.floqix/data/ssh`, with the pairing codes not yet proved, in `pairing/`, which only the user the server runs as can read. The image has no SSH keys of its own: the server generates its host key the first time a key is authorized.
- Docker's socket is root on the host, so only `setup`'s own container, which goes when it ends, has it, never the `floqix` container.

## On an SSH host

New project's Add a host sets up an SSH host: a Linux host where Claude runs directly, as one of its users, with that user's tools and files. The user runs one command there, as themselves (see `SshHostCommand` in the app's `src/lib/host-kind/ssh-host-kind/`):

```sh
echo 3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5 |
  sudo sh -c "$(curl -fsSL https://floqix.com/host.sh)" floqix 'ssh-ed25519 AAAA… floqix-app'
```

It's one line, with the port after the key when it isn't 2222. Three programs each do a part:

1. `site/host.sh`, as root, checks that the host can run the server, adds the user `floqix`, turns on lingering for you, and hands over to you (see "The script for Add a host" in `site/CLAUDE.md`).
2. `packaging/ssh-host/install.sh`, as you, installs the server's files and its Node, from the archive that `packaging/pack.sh` makes and the website publishes, `https://floqix.com/host-server.tar.gz`.
3. `host-server setup`, as you, is the same as in the container: it starts the server (`SshHost`), authorizes the app's key with the pairing code, and says it's ready.

The app then does what it does for a container: it connects, pairs, installs Claude Code unless you have it there, and signs Claude in. The host needs systemd, and OpenSSH's server installed, though not running, as the server runs an `sshd` of its own from it.

What's on the host, all of it the user's but `floqix`:

- `~/.floqix`, which only you can open: `bin/floqix`, the command that runs the rest (`packaging/ssh-host/floqix`), and beside it `floqix-browser`, which claude runs as its browser as the app signs it in (`packaging/ssh-host/floqix-browser`); `server/`, the server's files, with their version in `version` and a hash of them all in `build`; `node/`, the Node it runs on; and `data/`, the server's records, with its SSH server's keys and pairing codes in `ssh/`. A project in the home folder has its copies of your skills, plugins and MCP servers there too (see "The .floqix folder").
- `~/.config/systemd/user/floqix.service` runs the server from boot, whether you're logged in or not, and systemd starts it again if it stops. `SshHost` writes it from `packaging/ssh-host/floqix.service`, adding the version of the files and the port.
- The user `floqix`, in `/etc/passwd`, with your user ID, your group and your home folder, no password, and `/bin/sh`. An `sshd` that doesn't run as root can log in only its own user, so a user of its own wouldn't do. As one host can have one `floqix`, it runs Claude as one user, and `host.sh` refuses a second.
- Claude Code is the user's own, in `~/.local/bin` when the app installed it.

The commands at the top of `site/host.sh` take it all off again but Claude Code. `userdel` needs `--force` there, as your processes count as `floqix`'s, and must never have `--remove`, which would delete your home folder.

- The server listens at `/run/user/<uid>/floqix.sock`, in a folder only that user can open.
- A systemd service starts with almost none of the user's environment, so the server first asks their shell what a login sets, and takes that on (`LoginEnvironment`), for claude to find the same programs and variables as in their terminal. It asks once, as it starts, so a change to their startup files reaches Claude once `systemctl --user restart floqix` has run.
- Running the command again updates the server, as it recreates a container from a newer image. The service's unit names the version and the port, so when both are as they were, the server goes on as it is, with every claude on it; otherwise it restarts, which ends them. A server that updates itself gives its service the unit of its new files (`host-server install-service`), so that holds after too. So a change to `Protocol.VERSION` leaves the app unable to use an SSH host until a release has published it (see "Versions") and the user runs the command there again, which keeps its projects. Tell the user when you merge one.
- An account that isn't in `/etc/passwd`, such as one from a company's directory, is refused, as `floqix` would show in place of its name.
- A host set up before this has a `floqix` user of its own, and a rule for `sudo`. The command removes both, and the app finds the host again by its address, though its port has changed (see `HostList` in the app).

The Node is nodejs.org's own build, for x86-64 or ARM64, whose SHA-256 the script checks. It's a release of Node 24, the long-term support version, as nodejs.org's builds of 26, the container's, need `libatomic.so.1`, which Ubuntu and Debian don't install by default. To move to another release, change its version and checksums at the top of `packaging/ssh-host/install.sh`: they're those of `node-v<version>-linux-x64.tar.gz` and `-arm64.tar.gz` in `https://nodejs.org/dist/v<version>/SHASUMS256.txt`.

**The server for SSH hosts is published with the container's image, never by a merge** (see "Versions"): once `host-image.yml` has published an image, it starts the website's workflow, which packs the server from the commit that image was built from, with its version, and takes `site/host.sh` from there too, once `npm run check:ssh-host` passes (see "Publishing" in `site/CLAUDE.md`). Hosts set up from then on get it, and so do containers and SSH hosts that update themselves. The archive holds its version in the file `version`, beside `src/`, where the server reads it (`ServerSettings.VERSION`), and `packaging/pack.sh` takes it as its second argument; one packed without it, as by hand, has none.

## Updating itself

As the user asked, updating a container or an SSH host takes nothing but a click on Update, on the app's Hosts page (see `app/ui/src/components/hosts-page/CLAUDE.md`), rather than going back to the host to run a command. The app asks the host server, over the connection it has (`update`), and the server updates itself, by the same steps on both (`RealHostServerUpdater`):

1. It downloads the latest version's files, the archive that `packaging/pack.sh` makes and the website publishes (`https://floqix.com/host-server.tar.gz`), about 100 KB, into a temporary folder. When that's the version it runs already, as for the few minutes the website can take to have one the app has heard of, it stops there.
2. It tries them out: it starts that version (`stdio`), on the Node it runs on itself, and says hello to it. One that doesn't start here, or speaks another `Protocol.VERSION`, is never installed. It gives that version a data folder of its own meanwhile, as the server is still using its own, such as the store of its events (see "The events it has received").
3. It runs that version's own installer for its kind of host, `packaging/container/install.sh` or `packaging/ssh-host/install.sh`, which puts the files in place of those there. The first needs `sudo`, as the files in the container are root's. The second also downloads the version's Node when it isn't the one there, and gives the systemd service its new unit.
4. It answers with the version, and half a second later stops, as on `docker stop`, for Docker's restart policy or systemd to start it again, now from the new files. That ends every claude there, as running the command again does, so the app says so first.

- Whatever goes wrong before the last step leaves the server running as it was. It goes to the log, and the app shows why, with the command that updates the host from the outside.
- An update that's under way goes on when the app's connection drops, or the app closes, and a second app that asks meanwhile joins it.
- **What a server uses of the files it downloads is a contract between versions**, as a server of any version since this one may read them: the archive's URL, the file `version`, that `src/main.ts stdio` answers `hello`, and that `packaging/<kind>/install.sh` installs them, run with no arguments. Change what's in those, but not that they're there, or the hosts out there need the command again. `stdio` also has to leave its data folder alone as it answers `hello`, as version 1.7.11, the first that updates itself, tries a newer one out with the data folder that it's using itself.
- In a container, only the host server's own files change, in the container's writable layer, which stays when it's stopped and started again. Its Node, and Debian's packages, such as the SSH server, stay as its image has them, as only recreating the container changes those. So when a version of the server needs something of a newer image, such as a newer Node, have `packaging/container/install.sh` look for it, and stop without it, saying that the container has to be recreated: the app shows that, with the command that does it. The container's own version of the server comes back only if it's recreated from the same image.
- An SSH host's Node is the server's own, so it's updated with it. But as a version is tried out on the Node that's there before, one that can't start without a newer Node needs the command there too.
- A server from before this can't update itself, so its host needs the command once more. The app tells by `updatesItself` in `hello`, which such a server leaves out.
- The container on the local machine, the app updates another way, as it can reach Docker there: it recreates it from the latest image. The host server that the app runs on the local machine itself updates with the app.
- `HOST_SERVER_ARCHIVE` has the server take the latest version from another URL, as the checks do (see "Checking a change").

## On the local machine

As the user asked, the host server runs claude for the sessions on the local machine too, so the code that runs a session is the same there, in a container and on an SSH host. The app starts it as a child process, `host-server stdio`, and talks to it over its stdin and stdout, in the same protocol (see `LocalHostServer` in the app's `src/lib/host-clients/`).

- It ends with the app, with every claude it runs, as the user chose: they want the shared code, not sessions that go on once the app has closed. It does so as its stdin closes, which it does however the app ends, and on Windows too, which has no signal that a program can act on before it ends. So it keeps its records of them only for as long as it runs, in a temporary folder. What outlasts it, the events that its event bus has received, goes in the folder that the app gives it (`HOST_SERVER_DATA`), `host-server/` in the app's own data folder.
- It runs on the app's own Electron, as plain Node, so it has to run on that version of Node, and on Windows and macOS too, where the rest of this folder never runs: keep what depends on Linux out of `stdio` and what it uses.
- Never delete a folder that can have a link in it, such as one in a project, with `fs.rmSync` and `recursive`: on Windows, in Electron 45's Node, that empties the folder that a junction leads to, such as the user's own skill, and leaves a junction that leads nowhere, without an error. `Folder.delete` (`src/folder/folder.ts`) and `fs.promises.rm` delete only the link. That holds for the app's main process too, and nodejs.org's Node does it right, so the tests don't show it. To run some on Electron's Node, set `ELECTRON_RUN_AS_NODE=1` and start Electron with `--test --test-isolation=none <file>`.
- Each `start` says which claude to run and its whole environment (`claude`), as the app finds them, and each `health` which to check. On a host, the server finds claude itself, and rejects one that's given.
- `start` and `attach` give the ID of each claude's process (`pid`), for the app to measure its CPU and memory usage.

## Which kind of host it is

As the user asked, the host server knows whether it runs in the container, on an SSH host or on the local machine (`HOST_SERVER_KIND`, which `packaging/ssh-host/floqix` sets on an SSH host, and the app on the local machine), and rejects an app that expected the other, for the app to say so.

- The app says which it expects in `hello` (`kind`). A server from before that ignores it, and an app from before that leaves it out, so `Protocol.VERSION` didn't change.
- The app finds the words of `Protocol.wrongHostKind`, in `src/protocol/protocol.ts`, in what it's told (`WrongHostKind` in its `src/components/host-setup-steps/lib/remote-host/real-remote-host/connect-failures/`), so change the two together.
- An SSH server that hasn't authorized the app's key refuses it before any of this, so the app then says only that.

## Working on the server

In this folder, `npm install`, then `npm test` and `npm run typecheck`.

- It's TypeScript, which Node runs as it is, with no build, as it runs the app's main process. Write it as the `coding-style` skill says (`.claude/skills/coding-style/SKILL.md`, at the repository's root): each file a class, each interface in a file of its own, and only TypeScript that can simply be removed.
- It runs on Node's own modules and needs no packages, so the image has none. Keep it that way. `package.json`'s `"//"` key lists the packages that check it, with why each is there, as the app's does.
- The tests run mocks of claude, `MockClaudeCli`, of its installer, `MockClaudeInstaller`, of the health checks, `MockHealthChecks`, and of what updates the server, `MockHostServerUpdater`, each in a folder in `src/host-server/`, beside the real one and the base class they share, with the provider that the server gets one from, as that base class (see "Mocks" in the `coding-style` skill). A test that makes a `HostServer` hands it the mocks. One that runs the whole program sets `HOST_SERVER_MOCK_CLAUDE` for the mock claude (see `ServerSettings`), as `main.test.ts` does.
- The tests share their helpers in `src/test-helpers/`: `wait.ts`, a wait for something to come about, `tempFolder.ts` and `testSocket.ts`, a folder and a socket of a test's own, `thrownError.ts`, what a call throws, `eventRecorder.ts`, which records a process's events as they come, with what the process printed and how it ended, `recordingListener.ts`, the listener that a test hands a process, which records them, `idSource.ts`, which gives each request a connection sends its id, in the tests and in `scripts/container/check.ts`, and `hostServerCommand.ts`, which runs the `host-server` command for `main.test.ts`. A helper that only one class's test uses is in that class's folder, such as `src/host-server/recordingConnection.ts`. They go into the image with the server, so they can run in a container on a host too: `docker exec <name> sh -c 'cd /opt/host-server && node --test "src/**/*.test.ts"'`.
- `scripts/` checks both kinds of host for real, with Docker (see "Checking a change"), each with a `check.ts` in a folder of its own, which says what to check, and hands how to the classes beside it. In `container/`, `check-container/` starts its container and connects to the server in it, `setup-command/` runs `host-server setup`, and `process-output/` reads what a process printed. In `ssh-host/`, `check-ssh-host/` makes its host. What both use is in `lib/`: `sshClient.ts` logs in to a host over SSH, `checkArchive.ts` packs the host server's files from this checkout, `dockerCli.ts` runs docker, `checkStep.ts` runs each step and says how it went, and `checkResources.ts` names what a check makes, and removes it.
- On a host, the server runs on Linux only, but the tests run on Windows too, where sessions here work. There a server listens on a named pipe, as Node does on Windows for what is a Unix socket elsewhere (see `TestSocket.newPath` in `src/test-helpers/testSocket.ts`), so the test of a socket file left behind is skipped, as is the one of the SSH server's files' modes, which Windows doesn't give a file. So run them on Linux as well, in the toolbox (see `app/host/toolbox/CLAUDE.md`): `docker compose -f app/host/toolbox/compose.yaml run --rm toolbox test`, from the repository's folder.
- One end of a named pipe can't be closed alone, as one of a Unix socket can: once a program has closed its own, Node closes the other too, 50 ms after the last of what came in. So have what connects to the server, a test or `host-server open-link`, close its end only once it has its answers, as a server on a busy machine can take longer than that over them.

## Building and starting it

This folder is the image's build context. The app is to send it to a host as a tar archive over SSH, which `docker build` takes on standard input as its build context: `tar -c --exclude=node_modules . | ssh <host> docker build -t floqix -f packaging/container/Dockerfile -`. Docker doesn't read `Dockerfile.dockerignore`, beside the Dockerfile, from such an archive, so the archive leaves out `node_modules` itself. Here, in this folder, where `npm run build` runs the first of these:

```sh
docker build -t floqix -f packaging/container/Dockerfile .
docker run -d --name floqix --restart unless-stopped \
  -v floqix-home:/home/claude \
  -v floqix-claude:/home/claude/.claude \
  -v floqix-workspace:/workspace \
  -v floqix-server:/var/lib/host-server \
  floqix
docker exec floqix bash -c 'curl -fsSL https://claude.ai/install.sh | bash'
docker exec -it floqix claude
```

- The user's own container and volumes have these names, with Claude's sign-in in `floqix-claude`. So to try a change, put `test-` before each name, the image's too, such as `test-floqix-claude` (see "Testing beside the user" in the repository's `CLAUDE.md`).
- The third command installs Claude Code, as the image comes without it. The app does that itself (see "Installing Claude Code").
- The volume `floqix-home` is the `claude` user's home folder, so what's kept there, such as Claude Code, git's settings, keys Claude makes, and tools installed there for that user alone, isn't lost when the container is recreated, as the user asked that nothing be. A new one starts with what the image has there. Docker mounts it before `floqix-claude`, the folder in it.
- The volume `floqix-claude` is Claude Code's own folder: the sign-in, the settings and every session's history. `CLAUDE_CONFIG_DIR` points claude at it, so `.claude.json` is kept there too, and none of it is lost when the container is recreated, from the same image or a newer one. It keeps a volume of its own inside the home folder's, as containers from before had only this one.
- A project in the container works in the folder it was given there, in New project or on its page, which starts as `/home/claude`, the home folder of claude's user, which the home volume keeps (see `ProjectFolders` in the app's `src/components/project-folder-field/lib/`). The volume `floqix-workspace` keeps `/workspace`, which projects made before they could pick a folder work in.
- The volume `floqix-server` holds the host server's record of each claude it runs, so the app can catch up on what a claude did while it was away, even after the container is recreated. It holds the events of its event bus too (see "The events it has received").
- What Claude installs with `sudo` is in none of these volumes, so it's lost when the container is recreated (see "The container").
- `--restart unless-stopped` has Docker start the container again after a crash, and when the host restarts.
- What `docker run` is given after the image goes to `host-server`, as the image's entrypoint is `tini -- host-server`: given nothing, it serves, and `docker run --rm … floqix setup "<key>"` sets a host up (see "Setting a host up"), which creates the container as this `docker run` does, with port 2222 published, so a change here goes in `AppContainer.settings` in `src/host/container/appContainer.ts` too.
- A container started this way accepts no SSH connections, as no key has been authorized, and nor does it publish the port: that's for `setup`.
- In Git Bash, an argument that looks like a Linux path, such as the folder after a volume's name, is rewritten into a Windows one before Docker sees it, so put `MSYS_NO_PATHCONV=1` before such a `docker` command.

## Versions

GitHub publishes the image as `ghcr.io/floqix/floqix`, named after the repository, through `.github/workflows/host-image.yml`, and with each image the host server for SSH hosts, as the same version (see "On an SSH host").

**Never publish either, except with a version of the app, or when the user asks for it, as in "release the container".** As the user asked on 28 December 2026, that holds for containers and SSH hosts alike, even once a change to this folder or to `site/host.sh` has merged: a merge publishes neither, so tell the user that it goes out with the next release. Each one published has the app offer every container and SSH host an update, and updating one ends the claude processes running there.

Each image's major and minor versions are always those of the app's version it goes with:

- With each version, when its tag, such as `v1.5.0`, is pushed (see "Versions" in the repository's `CLAUDE.md`), as that version, 1.5.0, as `.github/workflows/release.yml` runs it before it makes the version's release.
- By hand, when the user asks for a release of the container, such as for a fix that can't wait for the next version: `gh workflow run host-image.yml --repo floqix/floqix --ref main`, or Run workflow on the workflow's Actions page. It publishes `main` as it is then, with all that has merged since the last image, as the newest version's number with its patch version incremented each time: after v1.5.0, 1.5.1, then 1.5.2. It reads the versions already published from the image's tags in the registry. Started on any other branch, it publishes nothing, so no branch's image becomes `latest`. A release of the container isn't a version: it makes no tag, and the app gets no release.

So `main` can be ahead of what hosts get. An image's `org.opencontainers.image.revision` label, which website.yml reads from the registry, names the commit it was built from, so `git diff <that commit> origin/main -- app/host site/host.sh` shows what the next one publishes.

As the user chose, a container and an SSH host have one version between them: the image's. The image has it in `HOST_SERVER_VERSION`, which the workflow builds it with, and the server answers `hello` with it (`version`), as one on an SSH host, or in a container that has updated itself, does with the version of the archive it came from. The website publishes the latest, with the `Protocol.VERSION` it speaks, as `https://floqix.com/host-server.json`, from which the app tells which hosts have an update (see `LatestHostVersion` in the app's `src/lib/latest-host-version/`, and the Hosts page). A server from before that leaves `version` out, so `Protocol.VERSION` didn't change for it, and the app takes it as older than any. One built by hand, as `npm run check` builds one, and the app's own on the local machine, have none (`''`).

Each image is tagged with its version, its major and minor version, its major version, and `latest`: `1.4.1`, `1.4`, `1` and `latest`. A host can stay on that one image, or follow the newest that goes with the app's 1.4, the newest `1.x.x`, or the newest of all. `latest` is what the app pulls on the local machine, and its command on a remote host (see "Setting a host up"), so a host gets the newest the next time either creates its container, or its host server updates itself (see "Updating itself").

Each time:

- It runs `check` in the toolbox first (see "Checking a change"), and publishes nothing if that fails.
- It builds the image for both CPU architectures a host may have, x86 (amd64) and ARM (arm64), and Docker on a host pulls the one it runs.
- It builds the image without the build cache, so Debian's packages in it, such as the SSH server, have that day's fixes (see "Keep in mind").
- A newer run on `main` cancels one still in progress, so the newest one's image is the one left as `latest`.
- The image is public, like the repository, so a host pulls it with no sign-in, and its page is https://github.com/orgs/floqix/packages/container/package/floqix. GitHub makes every new package private, and has no API to change that, so it was made public by hand in its settings, https://github.com/orgs/floqix/packages/container/floqix/settings. It can't be made private again.

To run a version, put its image, such as `ghcr.io/floqix/floqix:1.0.0`, in place of `floqix` in the `docker run` above. The app's Add a container sets up a new host with `latest`, the newest (see "Setting a host up"), so its command needs a version after v1.2.0, the first whose image has `setup`: with v1.2.0's, Docker says `exec setup failed`. Its pairing needs an image published after v1.4.0, as v1.4.0's and older ones have no `pair`: with one of those, setup prints the line to paste back, which the app no longer asks for, so the app goes on waiting there, saying that the host hasn't authorized its key yet. And a folder to mount needs one published after v1.11.0, as `setup` in those before it refuses the command that has one.

The images of v1.5.0, the versions before it and the first few after it have Claude Code in them, and newer ones don't. The app of v1.5.0 can't install it, so in a container from a newer image, a chat there says that it couldn't find the claude command, until the user updates the app or installs Claude Code there themselves (see "Building and starting it").

A release of the container reaches every host set up from then on before any version of the app does. So before you start one, look for a change that the released app can't work with, such as one to `Protocol.VERSION`, which the app must match exactly (see "The host server"): it would leave released apps unable to use those hosts until a version brings them an app that matches. If there's one, tell the user first, as only they can make that version. Tell them when you merge such a change too, as an app run from source then can't use the hosts it has until a release publishes a server that matches.

## Installing Claude Code

As the user asked, the image doesn't have Claude Code in it: the app installs it in the container before it signs Claude in (see "ClaudeSignInPanel" in the app's `src/components/CLAUDE.md`). Anthropic's terms say that "preinstalling or running Claude Code in your products or services" requires agreeing to its Commercial Terms of Service, and that Claude Code "must be installed and run as published by Anthropic" (see "Can customers offer Claude Code in their products?" at https://code.claude.com/docs/en/legal-and-compliance). The app no longer preinstalls it, but still runs it, so the first of those still applies.

- The host server runs Anthropic's own installer (`src/host-server/claude-installer/realClaudeInstaller.ts`) for the app's `install`, as a process like any claude, so an install goes on through a dropped connection, and the app hears how it ended.
- The installer runs as `claude`, not root, and puts Claude Code in `~/.local`, about 300 MB, in the `floqix-home` volume, so it's still there once the container is recreated. It needs about 512 MB of free memory.
- When it can't install Claude Code, it says why on stdout, under a line that starts with ✘, and when a download fails, curl says why on stderr. So the app reads both.
- The installer prints nothing while it downloads Claude Code, so once the host server has downloaded the installer, it prints a line that says so (`RealClaudeInstaller.DOWNLOADED`), and the app shows that, and the installer's own "Setting up Claude Code", as steps of their own (see "ClaudeSignInPanel" in the app's `src/components/CLAUDE.md`). The app looks for that line, so it can't change without the app.
- The managed settings name Claude Code's stable release channel (`autoUpdatesChannel`), about a week behind the latest release, which the installer and each update then install from.
- Claude Code looks for updates by itself only while it runs in a terminal, which it doesn't for the app, and recreating the container keeps the one it has. So the host server runs `claude update` each time the container starts (`ClaudeCli.update`, in `src/host-server/claude-cli/`), and `docker logs` shows what that said. `docker run` given `-e HOST_SERVER_UPDATE_CLAUDE=` leaves Claude Code as it is.
- On an SSH host, Add a host installs it in the same way, through `install`, unless the user has it there, and so does a chat that finds none. The host server never updates it there, as it's the user's own. It updates itself while they use it in a terminal, but not for the app, so `claude update` there gets a newer one.

## Signing Claude in

Claude signs in once on each host, with a sign-in of its own: the local machine's is never copied there. The user asked whether the app could copy it in, as the container is their own: Anthropic's terms say developers "may not collect, store, or intermediate Claude.ai credentials or session tokens — sign-in to a Claude account must complete through Anthropic's own flow", whoever's machine it is, so the app doesn't (see "Authentication and credential use" at https://code.claude.com/docs/en/legal-and-compliance). They do let the user sign in to the unmodified `claude` there with their own subscription.

As the user asked, that takes no terminal: the app runs claude's own sign-in there, `claude auth login`, and you sign in on Claude's page in your browser. The app never sees the account's password or the tokens claude gets, which stay there. It passes on one thing, the one-time authorization code that the page redirects the browser with, straight to claude, and neither keeps it nor logs it:

- claude opens its page in the browser that `BROWSER` names, which for a process started with `links` the host server sets to `host-server-browser` (see `packaging/container/Dockerfile`), or on an SSH host, to `packaging/ssh-host/floqix-browser`, as `packaging/ssh-host/floqix` tells it to (`HOST_SERVER_BROWSER`). That hands the page to the server, which sends it to the app, and the app opens it in the browser on the local machine.
- The page then redirects the browser to claude's OAuth callback, on a port of `localhost` that claude picked and listens on there. The app listens on that port on the local machine, and has the server go to the callback for the browser (`visit`), which goes only to a redirect URI that a page of that process named. It's what forwarding the port over SSH would do, which the host server's SSH server doesn't allow.
- Where the browser can't come back, as with a container from before `links`, or when the port is already in use on the local machine, the page shows a code instead, which you paste into the app, and it writes that to claude.

The terms don't say whether an app may pass that code on, so ask Anthropic before a version that signs Claude in this way goes out.

`claude auth status` says that Claude is signed in for as long as claude has a sign-in, also once Anthropic has rejected it. So the app has claude there find out (`SavedSignIn`, in `app/ui/src/lib/host-sign-ins/claude-sign-in/`): asked how much of the plan is used, claude asks Anthropic with its sign-in, which calls no model, and it removes a sign-in that's rejected and that it can't renew, so asking `claude auth status` again tells. The app never stops that claude before it's done, not even as it quits, as it could be renewing the sign-in, which would be lost. A chat that Anthropic refuses for the sign-in tells the app too, which counts Claude as signed out there from then on, whatever claude says, until a new sign-in, Anthropic or an answer in a chat shows that it works (see "How each host is" in `app/ui/src/lib/CLAUDE.md`).

- A claude that's running takes up a new sign-in by itself with its next message, so signing in again stops no session.
- A token or an API key in the environment (see below) can't be checked this way, as claude knows no plan of it, and signing Claude in doesn't replace it, as claude goes by the environment first. Once Anthropic rejects one, it has to be replaced where it was set.

Any one of these signs it in without the app, in a container with Claude Code installed:

- Run `docker exec -it floqix claude` and follow its sign-in. Open the link it prints in a browser on any machine, sign in, and paste the code the browser shows into claude's prompt.
- Make a long-lived token with `claude setup-token`, and pass it to `docker run` as `-e CLAUDE_CODE_OAUTH_TOKEN=…`.
- Pass an API key to `docker run` as `-e ANTHROPIC_API_KEY=…`.

On an SSH host, Claude runs as the user, so if they've signed in to Claude Code there, there's nothing to do. Otherwise the app signs it in there in the same way, as the last step of Add a host and of Reconnect, or from a chat, or they run `claude auth login` there themselves.

## Keep in mind

- The managed settings file keeps history ten years, as claude otherwise deletes a session's history 30 days after its last use. But when the account claude signs in with gets settings from its organization's admin console, claude reads those in place of the file, and history goes after 30 days unless they set `cleanupPeriodDays`.
- The host server keeps every event of a process until the app forgets the process (`forget`), so the app forgets each one once it has its end, or the next time it connects.
- Anything that runs as `claude` in the container can reach the host server's socket, the commands claude runs included, and so could write to or end any session's claude. That's no more than it could do already, as `claude` owns every file there, including each session's history.
- The same goes for the SSH server's keys, in the `floqix-server` volume: what runs as `claude` could authorize another key. An app's key already runs claude with any arguments, so it gives no more than that.
- With `sudo`, anything that runs as `claude` can be root in the container. It's root there alone: the container isn't privileged and has no Docker socket, so on the host it can do no more than root in any container Docker creates, which is what a container's main program runs as by default.
- A folder of the host's that the container has mounted is the exception (see "A folder of the host's"): what runs as `claude` can read, change and delete everything in it, on a Linux host as root, and so can every session in the container, whichever project it's in.
- In the container, the SSH server is Debian's OpenSSH as of the image's build, and a package install doesn't update itself: a host gets its fixes when its container is recreated from a newer image, which running the app's command again does, and the host server's update of itself doesn't. On an SSH host it's the host's own OpenSSH, which the host's updates cover, once the service has restarted.
- On an SSH host, all of this is as you: an app's key, though it can only connect to the host server, has it run claude as you, with any arguments. So the key is worth as much as your own login there, less `sudo`'s password.
- On a host that the internet can reach, anyone can try to log in on port 2222, and only the authorized app keys can. Its log has a line for each attempt, so `setup` keeps the container's log to 30 MB.

## Checking a change

Run the tests and the type check, here and in the toolbox (see "Working on the server"). Then check the image end to end with `npm run check`, which needs Docker running, or in the toolbox: `docker compose -f app/host/toolbox/compose.yaml run --rm toolbox check`, from the repository's folder. `scripts/container/check.ts` builds the image under a name of its own, so a real one isn't touched, starts a container from it, and checks that:

- the host server is the container's main program, under tini, as the `claude` user;
- the image has no Claude Code, and the host server, asked to start a claude, says so;
- the host server installs Claude Code with Anthropic's own installer, which downloads it for real, so the check needs the internet;
- Claude Code runs then: `claude --version`, `claude -p hi`, which says it isn't signed in, and claude's interactive screen, given a terminal by `script`;
- the host server checks its own health, and finds that only `claude` fails, as it isn't signed in, with a result for each check;
- the `claude` user installs a package with `sudo`, without a password, and has `sudo` in the container that setup creates too;
- the host server runs claude for a connection and sends what it does, and sends the same events again to a second connection;
- a claude started with a plugin that the app gives has the plugin's skill, and the plugin goes once the app forgets the process;
- a claude started with the copies in its project's `.floqix` folder has the skill, the plugin and the MCP server there, and the server deletes them when the app says to, the plugin only once that claude has ended;
- claude's sign-in has the app open its page, and answers the browser that the server brings back to it, here with a made-up code, which signs no one in;
- a claude started as the app starts it keeps running through a dropped connection. The next connection sends it a message, through the event bus, twice, as the app sends again what it isn't sure arrived, and claude takes it once. That connection gets everything it missed;
- that claude says its session's state, `running` and then `idle`, for the host server to publish (see "A session's state");
- the host server lists the events that its event bus received, that message and each state of its session, and still has them once the container is recreated;
- the host server's tests pass in the container;
- `host-server setup`, run as the app's command runs it, starts a container with the SSH server published, as `claude`, and prints the line with its port and the SSH server's host key;
- an app's key logs in over SSH and reaches the host server, which answers hello, as `floqix`, and as `claude` as older apps do, and a command it asks for runs `host-server connect` instead, which says that this is the container. Forwarding, a key that isn't authorized and root are refused;
- setup run again keeps the container, and authorizes a second app's key beside the first;
- setup piped a pairing code, as the app's command pipes it, authorizes a third app's key and prints no line, and that app, logging in for the first time, gets the proof of the code for the key ssh showed it, once;
- setup recreates a container from before, keeping its volumes and what it was given with `-e`, and when the port is already in use, says so and leaves the one before as it was;
- setup given a folder to mount that isn't there says so, and leaves the container running as it was;
- setup mounts a folder that is there, in which git works in another user's repository, keeps the container and the folder when it's run again without one, and unmounts it when it's told to;
- `docker stop` takes a moment, as the server ends each claude itself;
- the host server updates itself in place when the app asks, here to a version packed from your copy, keeping the container, and what was installed in it with `sudo`;
- once the container is recreated with the same volumes, Claude Code, Claude's sign-in file, git's settings in the home folder and the server's records are still there;
- the host server updates Claude Code as that container starts.

It removes its image, containers and volumes when it ends, as it does when it fails or is stopped. If one is killed, `npm run check -- --clean` removes what it left. That also removes whatever a check that's running has made, `npm run check:ssh-host` too, so run it only when no other check runs. When you're done, if Docker Desktop wasn't running before, stop it with `docker desktop stop`.

### On an SSH host

After a change to `site/host.sh`, `packaging/ssh-host/`, or what setup does, run `npm run check:ssh-host` too, which needs Docker as well (`node scripts/ssh-host/check.ts ubuntu` or `fedora` for one of the two). The website's workflow runs it on each pull request that changes any of these, and publishes nothing if it fails. It makes a host of a container with systemd, Ubuntu's and then Fedora's, with a user `dev` who may use `sudo`, and runs your copy of `host.sh` there as the app's command does, with your copy of the server. It checks that:

- the user an earlier version created is replaced, and the server and its SSH server run as `dev`, whose name stays theirs, from boot;
- the app's key logs in to `connect` alone: no other command, no forwarding, no other key, and no other user;
- the server checks the host's health, and finds that only `claude` fails, as there's no Claude Code yet, with a result for each check it could try;
- the server's store of its event bus's events works there, and has none yet;
- set up again for a second app, the server goes on as it was, and pairs with that app once;
- the server copies a skill to the `.floqix` folder of a project whose folder is the home folder, beside its own files there, and deletes that copy and nothing else (see "The .floqix folder");
- the server updates itself in place when the app asks, here to a version packed from your copy, and goes on as it was when it's then set up again with that version;
- a port that's in use, or below 1024, is refused with the server going on, and it moves to another port and back with its keys;
- setup says that the port is in use when another program took it before the server started, and the server has it back once that program has stopped;
- a second user is refused, and undoing it as `host.sh` says leaves `dev`'s files and processes alone.

A container can't check SELinux, which Fedora enforces, or a real boot. For those, boot Fedora's cloud image in QEMU, which itself runs in a container, and without hardware virtualization (`-accel tcg`) takes a few minutes.

### From the app

On each pull request, GitHub also has the app itself set both kinds of host up, sign Claude in there and work in a session, with what can go wrong at each step going wrong for real, such as another program on the port (see `e2e/remote-hosts/CLAUDE.md`). These tests compare what the command and the host server say word for word, so a change to that changes them too, and a new way for either to fail takes a test there. They run on GitHub alone.

To see it in the app yourself without mocks, add such a host in a hidden copy of the app (see the `run-floqix` skill). To get past signing in to Claude without an account, add `export ANTHROPIC_API_KEY=x` to the user's `~/.profile` before you run the command: claude then says that it's signed in, whatever the key.
