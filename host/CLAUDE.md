# host

What runs on a host, a machine that a project's sessions run on (see "Projects in a container" in `ui/src/components/sidebar/components/projects-section/CLAUDE.md`): `Dockerfile` builds the container's image, and `src/` is the host server, its main program. A command the app shows runs `host-server setup` on a remote host, which starts the container there and authorizes the app's key in it (see "Setting a host up"), and the app reaches the host server through the container's own SSH server, with a key of its own, or through docker itself when the container is on the local machine, the one the app runs on. The Dockerfile's comments say why each part is there. As the user asked, what the app shows calls all this the container, never a host, so the server's messages that reach the app do too. On an SSH host, a Linux host where Claude runs directly, as one of its users, the app installs the same host server without the container, with the scripts in `linux/` (see "On a Linux host"), so a message that both send names neither. And the app runs it on the local machine too, as a child process of its own, for the sessions there (see "On the local machine").

## The container

Debian, with git and Node, and claude, once the app has installed it (see "Installing Claude Code"), run as a user of its own, `claude`, not root, as is the host server, which starts it. So is the container's SSH server, OpenSSH's, which the host server runs too, on port 2222, once it has authorized an app's key (see `sshd_config`).

As the user asked, Claude can install what a project needs in the container: with `sudo`, the `claude` user runs any command as root, without a password, such as `sudo apt-get update && sudo apt-get install -y <package>`.

- claude itself doesn't start as root, as it then refuses `--allow-dangerously-skip-permissions`, which the app starts each one with so that a chat can switch to Bypass Permissions.
- A managed `CLAUDE.md` in the image, `/etc/claude-code/CLAUDE.md`, which Claude Code loads in each session, tells Claude that it has `sudo`, and that what it installs is gone once the container is recreated.
- That's because it's installed in the container itself, not in a volume. Only what's in the volumes, such as the home folder and `/workspace`, is still there after (see "Building and starting it").

## The host server

The host server runs claude for the app, each claude a process the app names, and keeps it running whether the app is connected or not, as the app's connection drops whenever the machine it's on sleeps or the network goes down, and as the user asked, a session at work goes on while the app is closed.

- The app reaches it with `host-server connect`, which joins that command's input and output to the server's socket in the container, `/tmp/host-server.sock`: on a remote host, as the one command the container's SSH server lets the app's key run (see "Setting a host up"); on the local machine, with `docker exec -i floqix host-server connect`. Messages go a line of JSON each way, as `src/protocol.ts` says: the app's requests and their answers, and each process's events.
- The first time an app connects, it asks the server to prove the one-time pairing code the app's command gave setup (`pair`), before it trusts the SSH server's host key (see "Setting a host up").
- The app's Add a container, a step of its New project, reaches a host this way before it adds it, and pairs with a remote one, and the app keeps a connection to each host it has this way, and reconnects whenever it drops (see `HostConnection` in the app's `src/lib/host-connection/`). Each says hello with the app's own copy of `Protocol.VERSION` (see `HostServerConnection.PROTOCOL_VERSION` in `src/lib/hostServerConnection.main.ts`). Change the two together. Of this folder, the app's code imports only types, which Node removes as it loads it, and `Worktrees`, which makes the worktrees of forks on the local machine (see "Forks' worktrees"), and `SkillHash`, which tells whether a synced skill is the same on the host (see "Synced skills"), and its tests run this server itself (see `testHostServer.main.ts` in `src/lib/`).
- The app names each process after the copy of the app that started it, and as it connects, ends any of its own that nothing in it runs any more. One at work when the app last quit isn't among them, as the app takes it up again as it opens, from its record (see `HostClaudeRecords` in the app's `src/components/claude-input/lib/`), reading its events from the first (see `HostProcessNames` in the app's `src/lib/`), leaving alone those of apps on other machines that use the host too.
- Every event of a process, a piece of its output, an error or its end, gets a sequence number, from 1, and is kept in a file of the process's own in `/var/lib/host-server`. After a reconnect, the app asks for the events after the last it has (`attach`), and gets just those, then each as it comes. What the app writes to a process has a sequence number too, so the app can send again what it isn't sure arrived, and the server writes it once.
- It runs claude with the arguments and folder the app gives, as the app runs claude on the local machine (see `ui/src/components/claude-input/lib/tab-claude/tabClaude.main.ts`), and passes on its output without reading it. Given no folder, it runs claude in the home folder.
- When the app asks as it starts a claude (`links`), it has the app open the pages that claude opens in a browser, as you're at the local machine, and goes back to claude for that browser (`visit`), which is how the app signs Claude in (see "Signing Claude in"). A server from before that leaves `links` out of its answer, so `Protocol.VERSION` didn't change for it, and an app that finds it missing has claude take a code instead.
- When the app asks (`install`), it installs Claude Code, running Anthropic's installer as it runs a claude (see "Installing Claude Code"). A server from before that says it has no such method, so `Protocol.VERSION` didn't change for it either, and the app then says how to update it. Only an SSH host is likely to have one, as an older image has Claude Code in it.
- It reads the pages Claude makes for the user to look at, its previews, for the app to show (`previewPage`): only a file whose name ends in `.html` or `.htm`, up to 20 MB. A server from before that rejects it as a method it doesn't have, so `Protocol.VERSION` didn't change for it, and the app says that the host needs updating.
- When it stops, as on `docker stop`, it ends every claude and records how. If it's killed instead, the next server marks the ones that were running as lost.

Its files, in `src/`, where a class's folder holds the classes only it uses (see "A class's folder" in the `coding-style` skill):

- `main.ts`: the `host-server` command, which runs the command it's given.
- `command-handlers/`: those commands (`commandHandlers.ts`), each with a handler in a folder of its own, with its input and output (see "Handlers" in the `coding-style` skill):
  - `serve/`: `host-server`, which serves, with Claude Code's own update, which the server runs as it starts in the container (`claudeUpdate.ts`, see "Installing Claude Code").
  - `stdio/`: `host-server stdio`, which serves the one app that started it, over its input and output (see "On the local machine").
  - `stopSignals.ts`: the signals that tell either to stop, such as `docker stop`'s, on which it stops once.
  - `connect/`: `host-server connect`, which joins its input and output to the server.
  - `setup/`: `host-server setup`, which sets a host up, with the classes only it uses:
    - `setup/`: setting the host up, which runs Docker through its socket (`setup.ts`), with the classes only it uses:
      - `setupInput.ts`: what the app's command gives it, checked.
      - `appContainer.ts`: the app's container on the host, which it starts, or recreates from a newer image.
      - `hostLine.ts`: the line it prints for an app from before pairing.
      - `docker/`: the calls of Docker's API that `setup.ts` makes through the socket, each named for what it does, such as starting a container or running a command in one (`docker.ts`), with the classes only it uses:
        - `dockerSocket.ts`: the requests themselves, through the socket, and reading what Docker answers.
        - `dockerFrames.ts`: the frames Docker sends a command's output in, as `docker.ts` reads what `host-server authorize` prints in the container.
        - `triesLeft.ts`: the attempts left at something retried until it works, as `docker.ts` asks Docker whether a command has ended.
      - `Container.ts`: the parts of what Docker says of a container that setup reads.
    - `pipedInput.ts`: what was piped to a program, as the app's command pipes setup its pairing code.
  - `authorize/`: `host-server authorize`, which authorizes an app's key, as setup runs it in the container.
  - `open-link/`: `host-server open-link`, which hands the server a page that claude opens in a browser (`openedLink.ts`).
  - `run/`: `host-server run`, which runs a program with the user's own environment, as the app's setup of a Linux host runs claude.
  - `serverSettings.ts`: where the server listens and what it runs with, from its environment.
  - `ssh.ts`: the container's SSH server, as the host server runs it.
  - `loginEnvironment.ts`: the environment a terminal of the user's has, which the server takes on on a Linux host (see "On a Linux host").
- `serverLog.ts`: the server's log, on stderr.
- `claude-installer/`: Claude Code's installer, as the server runs it: Anthropic's own (`realClaudeInstaller.ts`), and the mock of it that the tests run, with the base class they share.
- `server/`: the socket the server listens on (`server.ts`), with the classes only it uses:
  - `connection/`: one connection to it (`connection.ts`): it reads the requests that come in, and sends their answers. With it:
    - `incomingLines.ts`: the lines that come in on a connection, put together from the chunks they come in.
    - `incomingRequest.ts`: a request, read from its line and checked to be one, or an `InvalidRequest` (`invalidRequest.ts`), which says why it isn't.
    - `request-handlers/`: carrying out each request (`requestHandlers.ts`), each with a handler in a folder of its own, with its input and output, such as `start/`, with the hello that has to come first (`handshake.ts`), and a request's params, checked as they're read (`requestParams.ts`). `preview-page/` has the pages Claude makes on the host for the user to look at, read from their files (`previewPages.ts`).
  - `recordingConnection.ts`: a connection to the server for `server.test.ts`, which keeps each request with its answer.
- `processes/`: the claude processes, their events and their input (`processes.ts`), with the classes only it uses:
  - `browserLinks.ts`: the pages a process opens in a browser, for the app to open, and taking the process their OAuth callback.
  - `listenerAttachment.ts`: a connection attached to a process, as `processes.ts` answers `attach`: where the process has got to, and the start of the connection following it.
  - `processFiles.ts`: the files each process is kept in: how it was started, and its events.
  - `event-log/`: a process's events, in its file (`eventLog.ts`), with how it reads the file: where each line ends (`lineReader.ts`), and the text from one place in it to another (`fileRange.ts`).
  - `recordingListener.ts`: the listener `processes.test.ts` hands a process, which records the events it sends.
  - `interfaces/`: the interfaces only these use, such as `Process`.
- `wrongHostKind.ts`: what the server says to an app that expected the other kind of host.
- `refusal.ts`: the error a request is rejected with, saying why, which the request handlers and `processes.ts`, among others, throw.
- `protocol.ts`: the messages, which the app is to import too. Their interfaces, such as `Requests`, are in `interfaces/`.
- `worktrees/`: the git worktrees of forked sessions (`worktrees.ts`, see "Forks' worktrees"), with the classes only it uses:
  - `git.ts`: running git, and what it says of a worktree, with its errors (`gitError.ts`).
  - `filesCommit.ts`: the commit that takes the files of a session's worktree to its fork's.
  - `forkNames.ts`: the names to try for a worktree, `fork-1`, `fork-2` and so on.
- `synced-skills/`: the skills synced to a project here (`syncedSkills.ts`, see "Synced skills"), with the classes only it uses:
  - `syncFolder.ts`: a project's sync folder: where it is, whether it can be used, and removing it once it's empty.
  - `skillPaths.ts`: the names and paths a synced skill may have, so nothing is written outside its folder.
  - `gitExclude.ts`: keeping the sync folder out of the project's Git status.
- `skillHash.ts`: the hash of a skill's files, which the app and the server each work out, to compare them.
- `sshKeys.ts`: that server's host key, and the apps' keys it authorizes.
- `pairing.ts`: the one-time pairing codes that apps' commands leave, and the proof of one that `pair` answers with.
- `setupProblem.ts`: what went wrong in `host-server setup`, said for the person who ran it.
- `interfaces/`: the interfaces of these files, each in a file of its own.

## Forks' worktrees

As the user asked, the app forks a session by one rule wherever it runs: when the session's folder is in a git repository, the fork gets a git worktree of its own, and otherwise it only forks the conversation, and works in the same folder. `Worktrees`, in `src/worktrees/`, is where that rule is, and where the worktrees are made and removed. What a fork gets is in `ui/src/components/claude-input/components/message-list/components/turn/components/reply-actions/CLAUDE.md`.

- The host server makes and removes the worktrees of sessions on its host, as the app asks it to (`makeWorktree` and `removeWorktree`), and answers once git is done, going on with other requests meanwhile. A server from before that has neither method, so `Protocol.VERSION` didn't change for them, and the app then says in Fork's tooltip how to update it (see `HostWorktrees` in the app's `src/components/sidebar/lib/forks/`).
- The app runs the same code itself for sessions on the local machine (see `forks.main.ts` there), from this folder, or from the copy of it that its installers carry. So it has to work on Windows and macOS as well, and its messages, which Fork's tooltip shows, don't say where the session runs.

## Synced skills

As the user asked, the app syncs skills from the local machine to a host, into `floqix_skill_sync` at the root of the project's folder, for every session in that project to have: `SyncedSkills`, in `src/synced-skills/`, lists, writes and removes them there (`syncedSkills`, `syncSkill` and `removeSyncedSkill`). The app decides which go where, and starts each claude with the folder (see "Synced to containers and hosts" in `ui/src/components/skills-page/CLAUDE.md`).

- Each skill is in `floqix_skill_sync/.claude/skills/<name>`, as claude loads skills only from `.claude/skills` in a folder it's given with `--add-dir`, not from the folder itself. It finds those that come later too, once it's told to load its skills again.
- In a Git repository, the folder is added to `.git/info/exclude`, so it never shows in `git status` or gets committed, and the project's own `.gitignore` stays as it is. `git clean -fdx` still deletes it, and the app's next check copies the skills again.
- A sync folder that's a link is refused, as a cloned repository could have one that leads out of the project.
- A server from before that has none of the three methods, so `Protocol.VERSION` didn't change for them, and the app then says on the Skills page how to update it.

## One model for containers and SSH hosts

As the user asked, a container and an SSH host are set up and connected to the same way, by the same code, which diverges only where it's absolutely necessary. The model is the container's: one command, run on the host, sets up the host server, which runs an SSH server of its own, on a port of its own, 2222 unless it's another, and authorizes the app's key there for `host-server connect` alone. The app doesn't go through the host's own SSH server.

**SSH hosts don't work this way yet.** "On a Linux host" below describes what's there now: `site/host.sh` authorizes the app's key on the host's own SSH server, to run any command, and the app installs the rest over it. Until that's replaced, don't build more on it, and don't take it as the design to follow.

When you design or change anything here:

- Start from how the container does it, and have the SSH host run the same code: `setup`, `authorize`, `Ssh`, `SshKeys`, `Pairing` and `sshd_config`, and in the app, the steps that add one.
- What has to differ is what the container gets from its image or from Docker, and an SSH host can't: how the host server and its Node get there, what keeps the server running (Docker's restart policy, or systemd), and whose user, files and environment Claude has. Keep each of those in one small place, behind what the two share.
- Before you add another difference, say what makes it impossible to share, and ask the user. Write each they agree to here, with why.

## Setting a host up

As the user asked, setting a host up takes one short command, the same on Linux, macOS and Windows, with the work in the image, which the app's Add a container, a step of its New project, shows for a remote host with the app's own public key and a one-time pairing code in it (see `ContainerCommand` in the app's `add-host-step/lib/`):

```sh
echo 3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5 |
  docker run -i --rm --pull always -u root -v /var/run/docker.sock:/var/run/docker.sock \
  ghcr.io/floqix/floqix setup "ssh-ed25519 AAAA… floqix-app"
```

It's one line, which bash, zsh, PowerShell and cmd all take as it is. On Linux, Docker runs through `sudo` in it, and it installs Docker first if it isn't installed. It needs nothing of the host but Docker: no administrator rights on a Windows host, and nothing on the host's own system changes but its containers. On the local machine there's nothing to run: the app creates the container itself, as the `docker run` in "Building and starting it" does (see `Docker` in the app's `src/lib/docker/`).

- `setup` runs in a container of its own, from the latest image, which `--pull always` downloads each time, as root, with Docker's socket, which it runs Docker through as the `docker` command would.
- It starts the `floqix` container as the `docker run` in "Building and starting it" does, with its SSH server published on port 2222, or on the port the app was given, which the command sets with `-e FLOQIX_PORT`. A `floqix` container that's there already stays as it is, if it's from this image with the port published; otherwise it's recreated, keeping its volumes and what it was given with `-e`, such as a token for Claude. The new container starts before the old one goes, so when it can't, as when the port is already in use, the old one starts again as it was, and setup says what to do.
- It authorizes the app's key, with `host-server authorize` in the container, which keeps the keys authorized before, one for each machine whose app adds the host, and says the container is ready, and which port the app connects to the Floqix server on. As the user asked, it doesn't call that an SSH port, which reads as port 22. The app then connects by itself, at the address and port it was given, which setup doesn't guess: behind NAT or a firewall, only the user knows what reaches the host.
- The pairing code comes in on setup's stdin, which `docker run -i` hands it, rather than as an argument, which anyone on a Linux host could read as the command runs. Setup hands it to `host-server authorize` in an environment variable (`FLOQIX_PAIRING`), which no one else on the host can read either, and authorize keeps it for the app's key, beside the SSH server's keys, before it authorizes the key. The first time the app logs in, trusting the host key the server shows, it asks the host server to prove the code (`pair`), for a nonce of the app's own: an HMAC of the nonce and the server's host key, keyed with the code (`src/pairing.ts`). The app checks the proof against the host key ssh showed it, and only then trusts that key, and it alone there. Something answering in the server's place has neither the code nor the server's host key, so it can't make the proof. The server spends the code as it proves it, and the code expires 15 minutes after it kept it, so a code read later, as from a shell's history, is of no use.
- The commands of apps from before pairing pipe setup no code, and run it with `-e "FLOQIX_NAME=$(hostname)"`, the host's hostname, which a container can't see. For them, setup prints the line they take back, as it did: `claude@<hostname>:2222,<public IP address>:2222` and the SSH server's host key, the address from `https://checkip.amazonaws.com`.
- `FLOQIX_CONTAINER` and `FLOQIX_PORT` name the container and its port on the host in place of `floqix` and 2222, as `scripts/check.ts` sets them, and `FLOQIX_PORT=0` takes any free port.
- In a cloud, such as on AWS, the app reaches the host only once its firewall allows inbound connections on the port, as an AWS security group does.

The SSH server (`sshd_config`, `src/command-handlers/ssh.ts`, `src/sshKeys.ts`):

- As the user asked, the app logs in as `floqix`, as it does on an SSH host (`Ssh.USER` in the app). In the container that's a second name for the `claude` user, with the same user ID, as the server runs as `claude`, not root, so it can log in no one else. It takes `claude` too, which apps from before that log in as, and which the lines of the containers they added have. The host server starts it only once a key is authorized: until then, the container accepts no SSH connections.
- It accepts keys alone, and an authorized key runs `host-server connect` and nothing else, which the config says (`ForceCommand`) and so does each key's line in `authorized_keys` (`restrict` and a `command`): no shell, no other command, no terminal, no forwarding of any kind, no sftp.
- Its host key and the keys it authorizes are in `/var/lib/host-server/ssh`, in the `floqix-server` volume, so they stay when the container is recreated, with the pairing codes not yet proved, in `pairing/`, which only `claude` can read. The image has no SSH keys of its own: the server generates its host key the first time a key is authorized.
- Docker's socket is root on the host, so only `setup`'s own container, which goes when it ends, has it, never the `floqix` container.

## On a Linux host

New project's Add a host sets up an SSH host: a Linux host where Claude runs directly, as one of its users, with that user's tools and files. The user runs one command there, which authorizes the app (`site/host.sh`, with its notes in `site/CLAUDE.md`), and the app does the rest over SSH, a step at a time (see `LinuxSetup` in the app's `add-linux-host-step/lib/linux-setup/`), with the scripts in `linux/`. It installs this same host server there, and runs it on a Node of its own.

What's on the host, all of it the user's:

- `~/.floqix` holds what the app installs: `bin/floqix`, the command that runs the rest (`linux/floqix`), and beside it `floqix-browser`, which claude runs as its browser as the app signs it in (`linux/floqix-browser`); `server/`, which has this folder's `package.json`, `src/` and `linux/`, and in `build` a hash of them all; `node/`, the Node it runs on; `data/`, the server's records; and `pairing`, the pairing code from the last command that ran.
- `~/.config/systemd/user/floqix.service` (`linux/floqix.service`) runs the server as a systemd service of the user's, from boot, as the command turned lingering on for them. So it runs whether they're logged in or not, and systemd starts it again if it stops.
- Claude Code is the user's own, in `~/.local/bin` when the app installed it, with Anthropic's installer. It updates itself while they use it in a terminal, but not for the app, so `claude update` there gets a newer one.

To take it all off a host but Claude Code: `systemctl --user disable --now floqix`, then `rm -rf ~/.floqix ~/.config/systemd/user/floqix.service`, and for the app's user, the commands at the top of `site/host.sh`.

How it differs from the container:

- The server listens at `/run/user/<uid>/floqix.sock`, in a folder only that user can open.
- A systemd service starts with almost none of the user's environment, so the server first asks their shell what a login sets, and takes that on (`LoginEnvironment`), for claude to find the same programs and variables as in their terminal. It asks once, as it starts, so a change to their startup files reaches Claude once `systemctl --user restart floqix` has run.
- `~/.floqix/bin/floqix connect` joins the app to the server. The line that authorizes the app's key runs it (see `site/host.sh`), on every host set up so far, so it has to stay there and keep working.
- The server is updated only when Add a host sets the host up again, which compares the hash of its files. It then restarts, unless a claude is running on it, which that would stop: the new files wait for its next start, or for the host to be set up again, which restarts a server that started before its files were installed. So a change to `Protocol.VERSION` leaves the app unable to use each Linux host until the user adds it again, at the same address and port, which keeps its projects, and restarts the server, as it doesn't answer the app. Tell the user when you merge one.

What the two share, as the user asked: the host server, the same code on each, and in the app, the user it logs in as, the pairing code, the probe of the port (`PortProbe`) and reading what the page sends (`PairingRequests`, in the New project dialog's `lib/`). The SSH server and authorizing the key aren't shared yet, and are to be (see "One model for containers and SSH hosts").

## On the local machine

As the user asked, the host server runs claude for the sessions on the local machine too, so the code that runs a session is the same there, in a container and on an SSH host. The app starts it as a child process, `host-server stdio`, and talks to it over its stdin and stdout, in the same protocol (see `LocalHostServer` in the app's `src/lib/host-connections/`).

- It ends with the app, with every claude it runs, as the user chose: they want the shared code, not sessions that go on once the app has closed. It does so as its stdin closes, which it does however the app ends, and on Windows too, which has no signal that a program can act on before it ends. So it keeps its records only for as long as it runs, in a temporary folder.
- It runs on the app's own Electron, as plain Node, so it has to run on that version of Node, and on Windows and macOS too, where the rest of this folder never runs: keep what depends on Linux out of `stdio` and what it uses.
- Each `start` says which claude to run and its whole environment (`claude`), as the app finds them. On a host, the server finds claude itself, and rejects one that's given.
- `start` and `attach` give the ID of each claude's process (`pid`), for the app to measure its CPU and memory usage.

## Which kind of host it is

As the user asked, the host server knows whether it runs in the container, on an SSH host or on the local machine (`HOST_SERVER_KIND`, which `linux/floqix` sets on an SSH host, and the app on the local machine), and rejects an app that expected the other, for the app to say so.

- The app says which it expects in `hello` (`kind`). A server from before that ignores it, and an app from before that leaves it out, so `Protocol.VERSION` didn't change.
- Add a host runs scripts before it says hello, which the container's SSH server never runs: it runs `host-server connect` instead, which then says that it's the container.
- The app finds the words of `src/wrongHostKind.ts` in what it's told (`WrongHostKind` in its `src/lib/`), so change the two together.
- An SSH server that hasn't authorized the app's key refuses it before any of this, so the app then says only that.

The scripts in `linux/`:

- The app sends each as one command: `setup.sh`, which has what they share, then the script's variables, which are the app's own, never text someone typed, and then the script (see `HostFiles` in the app). `/bin/sh` runs it as the user, so keep them to POSIX sh. A checkout on Windows gives them Windows' line endings, which the app takes out as it sends them.
- The app shows what a script prints as the output of its step. Two kinds of line it reads: `floqix$ <command>`, a command the script ran, and `floqix: <name> <value>`, a value for the app. A script that can't go on says why, and what to do about it, on the last line of its stderr, which the app shows as the reason the step failed.
- Each can run again: it says `floqix: found`, and changes nothing, when what it installs is there already.
- Each takes an SSH connection of its own, and some firewalls limit those, such as `ufw limit ssh`, which refuses the sixth within 30 seconds from one machine. The app then waits until the host accepts them again, saying so, but keep them few: a script that waits for something waits on the host, as `service.sh` does for the server to start, rather than have the app connect to ask.
- None needs root, so none installs anything with the host's package manager. A tool that's missing, such as curl, stops the setup, which says which one to install.

The Node is nodejs.org's own build, for x86-64 or ARM64, whose SHA-256 the script checks. It's a release of Node 24, the long-term support version, as nodejs.org's builds of 26, the container's, need `libatomic.so.1`, which Ubuntu and Debian don't install by default. To move to another release, change its version in `nodeRelease.main.ts`, in the app's `add-linux-host-step/lib/linux-setup/`, with the size and SHA-256 of `node-v<version>-linux-x64.tar.gz` and `-arm64.tar.gz`, from `https://nodejs.org/dist/v<version>/` and its `SHASUMS256.txt`.

To check a change to `linux/` or `site/host.sh`, set up a host for real, as the tests use a mock of one (`ScriptedHost`, in the app). A container that runs systemd will do. This makes one from a Dockerfile, with an SSH server, a user `dev` who may use `sudo`, and nothing else:

```dockerfile
FROM ubuntu:24.04
RUN apt-get update && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
      systemd systemd-sysv libpam-systemd dbus openssh-server sudo curl ca-certificates \
 && useradd --create-home --shell /bin/bash dev && echo 'dev ALL=(ALL) NOPASSWD: ALL' >/etc/sudoers.d/dev \
 && systemctl enable ssh
STOPSIGNAL SIGRTMIN+3
CMD ["/sbin/init"]
```

```sh
docker build -t floqix-linux-host .
docker run -d --name floqix-linux-host --privileged --cgroupns=private \
  --tmpfs /run --tmpfs /run/lock --tmpfs /tmp -p 127.0.0.1:2201:22 floqix-linux-host
```

Then add it in a hidden copy of the app (see the `run-floqix` skill), at 127.0.0.1 and port 2201, and run the app's command there, with your copy of `host.sh` in place of the published one:

```sh
docker exec -i -u dev floqix-linux-host sh -c 'tr -d "\r" >~/host.sh' <site/host.sh
docker exec -it -u dev -w /home/dev floqix-linux-host bash
# There, with the code and the key from the app's command:
echo <code> | sudo sh -c "$(cat host.sh)" floqix '<public key>'
```

- To get past signing in to Claude without an account, add `export ANTHROPIC_API_KEY=x` to `dev`'s `~/.profile` before the setup starts the host server, which reads it once: claude then says that it's signed in, whatever the key.
- Check a second distribution too, such as Fedora, as its packages and its `sshd` differ. A container can't check SELinux, which Fedora enforces, or a real boot: for those, boot its cloud image in QEMU, which itself runs in a container, and without hardware virtualization (`-accel tcg`) takes a few minutes.
- `docker rm -f floqix-linux-host` removes it, and `docker image rm floqix-linux-host` its image.

## Working on the server

In this folder, `npm install`, then `npm test` and `npm run typecheck`.

- It's TypeScript, which Node runs as it is, with no build, as it runs the app's main process. Write it as the `coding-style` skill says (`.claude/skills/coding-style/SKILL.md`, at the repository's root): each file a class, each interface in a file of its own, and only TypeScript that can simply be removed.
- It runs on Node's own modules and needs no packages, so the image has none. Keep it that way. `package.json`'s `"//"` key lists the packages that check it, with why each is there, as the app's does.
- The tests run a mock claude, `MockClaudeCli`, in `src/claude-cli/` beside the real one and the base class they share (see "Mocks" in the `coding-style` skill), and a mock of its installer, `MockClaudeInstaller`, in `src/claude-installer/` in the same way, and share their helpers in `src/testing.ts`, with `src/eventRecorder.ts`, which records a process's events as they come, `src/idSource.ts`, which gives each request a connection sends its id, in the tests and in `scripts/check.ts`, and `src/hostServerCommand.ts`, which runs the `host-server` command for `main.test.ts`. A helper that only one class's test uses is in that class's folder, such as `src/processes/recordingListener.ts` and `src/server/recordingConnection.ts`. They go into the image with the server, so they can run in a container on a host too: `docker exec <name> sh -c 'cd /opt/host-server && node --test "src/**/*.test.ts"'`. `scripts/check.ts` says what to check, and hands how to the classes beside it: `check-container/` starts its container and connects to the server in it, `setupCommand.ts` runs `host-server setup`, `sshClient.ts` logs in to a container over SSH, `process-output/` reads what a process printed, `dockerCli.ts` runs docker, and `checkResources.ts` names what the check makes, and removes it.
- The server runs on Linux only, in the container, but the tests run on Windows too, where sessions here work. There a server listens on a named pipe, as Node does on Windows for what is a Unix socket elsewhere (see `Testing.socketPath` in `src/testing.ts`), so the test of a socket file left behind is skipped, as is the one of the SSH server's files' modes, which Windows doesn't give a file. So run them on Linux as well, in the toolbox (see `host/toolbox/CLAUDE.md`): `docker compose -f host/toolbox/compose.yaml run --rm toolbox test`, from the repository's folder.

## Building and starting it

This folder is the image's build context. The app is to send it to a host as a tar archive over SSH, which `docker build` takes on standard input as its build context: `tar -c --exclude=node_modules . | ssh <host> docker build -t floqix -`. Docker doesn't read `.dockerignore` from such an archive, so the archive leaves out `node_modules` itself. Here, in this folder, where `npm run build` runs the first of these:

```sh
docker build -t floqix .
docker run -d --name floqix --restart unless-stopped \
  -v floqix-home:/home/claude \
  -v floqix-claude:/home/claude/.claude \
  -v floqix-workspace:/workspace \
  -v floqix-server:/var/lib/host-server \
  floqix
docker exec floqix bash -c 'curl -fsSL https://claude.ai/install.sh | bash'
docker exec -it floqix claude
```

- The third command installs Claude Code, as the image comes without it. The app does that itself (see "Installing Claude Code").
- The volume `floqix-home` is the `claude` user's home folder, so what's kept there, such as Claude Code, git's settings, keys Claude makes, and tools installed there for that user alone, isn't lost when the container is recreated, as the user asked that nothing be. A new one starts with what the image has there. Docker mounts it before `floqix-claude`, the folder in it.
- The volume `floqix-claude` is Claude Code's own folder: the sign-in, the settings and every session's history. `CLAUDE_CONFIG_DIR` points claude at it, so `.claude.json` is kept there too, and none of it is lost when the container is recreated, from the same image or a newer one. It keeps a volume of its own inside the home folder's, as containers from before had only this one.
- The volume `floqix-workspace` holds the projects' folders. A project in the container works in `/workspace` itself, as the app's New project asks for no folder there (see `NewProjectDialog` in the app's `src/components/sidebar/components/projects-section/components/new-project-dialog/`).
- The volume `floqix-server` holds the host server's record of each claude it runs, so the app can catch up on what a claude did while it was away, even after the container is recreated.
- What Claude installs with `sudo` is in none of these volumes, so it's lost when the container is recreated (see "The container").
- `--restart unless-stopped` has Docker start the container again after a crash, and when the host restarts.
- What `docker run` is given after the image goes to `host-server`, as the image's entrypoint is `tini -- host-server`: given nothing, it serves, and `docker run --rm … floqix setup "<key>"` sets a host up (see "Setting a host up"), which creates the container as this `docker run` does, with port 2222 published, so a change here goes in `AppContainer.settings` in `src/command-handlers/setup/setup/appContainer.ts` too.
- A container started this way accepts no SSH connections, as no key has been authorized, and nor does it publish the port: that's for `setup`.
- In Git Bash, an argument that looks like a Linux path, such as the folder after a volume's name, is rewritten into a Windows one before Docker sees it, so put `MSYS_NO_PATHCONV=1` before such a `docker` command.

## Versions

GitHub publishes the image as `ghcr.io/floqix/floqix`, named after the repository, through `.github/workflows/host-image.yml`. As the user asked, it does so with each merge that changes this folder, by hand when the user asks for a release of the container, and with each version, and versions each image so that its major and minor versions are always those of the app's version it goes with:

- With each merge that changes this folder, as a release of the container alone, with the newest version's number and its patch version incremented each time: after v1.4.0, 1.4.1, then 1.4.2. It reads the versions already published from the image's tags in the registry. A merge that changes only notes (`*.md`), what the app installs on a Linux host (`linux/`), or the toolbox (`toolbox/`), publishes nothing, as they aren't in the image, and a new image has the app's command recreate a host's container, which ends the claude processes running in it. Nor does a merge that changes only the workflow, so that changing how images are published doesn't publish one.
- By hand, when the user asks for a release of the container, such as one after a merge that published nothing: `gh workflow run host-image.yml --repo floqix/floqix --ref main`, or Run workflow on the workflow's Actions page. It gets the next patch version, as a merge's image does, and is built from `main` as it is then. Started on any other branch, it publishes nothing, so no branch's image becomes `latest`. A release of the container isn't a version: it makes no tag, and the app gets no release.
- With each version, when its tag, such as `v1.5.0`, is pushed (see "Versions" in the repository's `CLAUDE.md`), as that version, 1.5.0, as `.github/workflows/release.yml` runs it before it makes the version's release. A version increments the minor version, so the merges after v1.5.0 publish 1.5.1, 1.5.2 and so on.

Each image is tagged with its version, its major and minor version, its major version, and `latest`: `1.4.1`, `1.4`, `1` and `latest`. A host can stay on that one image, or follow the newest that goes with the app's 1.4, the newest `1.x.x`, or the newest of all. `latest` is what the app pulls on the local machine, and its command on a remote host (see "Setting a host up"), so a host gets a change the next time either creates its container, without waiting for a version.

Each time:

- It runs `check` in the toolbox first (see "Checking a change"), and publishes nothing if that fails.
- It builds the image for both CPU architectures a host may have, x86 (amd64) and ARM (arm64), and Docker on a host pulls the one it runs.
- It builds the image without the build cache, so Debian's packages in it, such as the SSH server, have that day's fixes (see "Keep in mind").
- A newer run on `main`, a merge's or one started by hand, cancels one still in progress, so the newest one's image is the one left as `latest`.
- The image is public, like the repository, so a host pulls it with no sign-in, and its page is https://github.com/orgs/floqix/packages/container/package/floqix. GitHub makes every new package private, and has no API to change that, so it was made public by hand in its settings, https://github.com/orgs/floqix/packages/container/floqix/settings. It can't be made private again.

To run a version, put its image, such as `ghcr.io/floqix/floqix:1.0.0`, in place of `floqix` in the `docker run` above. The app's Add a container sets up a new host with `latest`, the newest (see "Setting a host up"), so its command needs a version after v1.2.0, the first whose image has `setup`: with v1.2.0's, Docker says `exec setup failed`. Its pairing needs an image published after v1.4.0, as v1.4.0's and older ones have no `pair`: with one of those, setup prints the line to paste back, which the app no longer asks for, so the app goes on waiting there, saying that the host hasn't authorized its key yet.

The images of v1.5.0, the versions before it and the merges soon after it have Claude Code in them, and newer ones don't. The app of v1.5.0 can't install it, so in a container from a newer image, a chat there says that it couldn't find the claude command, until the user updates the app or installs Claude Code there themselves (see "Building and starting it").

As a merge publishes `latest`, it reaches every host set up from then on before any version does. So a change that the released app can't work with, such as one to `Protocol.VERSION`, which the app must match exactly (see "The host server"), leaves released apps unable to use those hosts until a version brings them an app that matches. Tell the user when you merge one, as only they can make that version.

## Installing Claude Code

As the user asked, the image doesn't have Claude Code in it: the app installs it in the container before it signs Claude in (see "ClaudeSignInPanel" in the app's `src/components/CLAUDE.md`). Anthropic's terms say that "preinstalling or running Claude Code in your products or services" requires agreeing to its Commercial Terms of Service, and that Claude Code "must be installed and run as published by Anthropic" (see "Can customers offer Claude Code in their products?" at https://code.claude.com/docs/en/legal-and-compliance). The app no longer preinstalls it, but still runs it, so the first of those still applies.

- The host server runs Anthropic's own installer (`src/claude-installer/realClaudeInstaller.ts`) for the app's `install`, as a process like any claude, so an install goes on through a dropped connection, and the app hears how it ended.
- The installer runs as `claude`, not root, and puts Claude Code in `~/.local`, about 300 MB, in the `floqix-home` volume, so it's still there once the container is recreated. It needs about 512 MB of free memory.
- When it can't install Claude Code, it says why on stdout, under a line that starts with ✘, and when a download fails, curl says why on stderr. So the app reads both.
- The managed settings name Claude Code's stable release channel (`autoUpdatesChannel`), about a week behind the latest release, which the installer and each update then install from.
- Claude Code looks for updates by itself only while it runs in a terminal, which it doesn't for the app, and recreating the container keeps the one it has. So the host server runs `claude update` each time the container starts (`src/command-handlers/serve/claudeUpdate.ts`), and `docker logs` shows what that said. `docker run` given `-e HOST_SERVER_UPDATE_CLAUDE=` leaves Claude Code as it is.
- On a Linux host, Add a host installs it with the same installer (`linux/claude.sh`), unless the user has it there, and a chat that finds none offers to, through `install`. The host server never updates it there, as it's the user's own.

## Signing Claude in

Claude signs in once on each host, with a sign-in of its own: the local machine's is never copied there. The user asked whether the app could copy it in, as the container is their own: Anthropic's terms say developers "may not collect, store, or intermediate Claude.ai credentials or session tokens — sign-in to a Claude account must complete through Anthropic's own flow", whoever's machine it is, so the app doesn't (see "Authentication and credential use" at https://code.claude.com/docs/en/legal-and-compliance). They do let the user sign in to the unmodified `claude` there with their own subscription.

As the user asked, that takes no terminal: the app runs claude's own sign-in there, `claude auth login`, and you sign in on Claude's page in your browser. The app never sees the account's password or the tokens claude gets, which stay there. It passes on one thing, the one-time authorization code that the page redirects the browser with, straight to claude, and neither keeps it nor logs it:

- claude opens its page in the browser that `BROWSER` names, which for a process started with `links` the host server sets to `host-server-browser` (see `Dockerfile`), or on a Linux host, to `linux/floqix-browser`, as `linux/floqix` tells it to (`HOST_SERVER_BROWSER`). That hands the page to the server, which sends it to the app, and the app opens it in the browser on the local machine.
- The page then redirects the browser to claude's OAuth callback, on a port of `localhost` that claude picked and listens on there. The app listens on that port on the local machine, and has the server go to the callback for the browser (`visit`), which goes only to a redirect URI that a page of that process named. It's what forwarding the port over SSH would do, which neither the container's SSH server nor the app's key on a Linux host allows.
- Where the browser can't come back, as with a container from before `links`, or when the port is already in use on the local machine, the page shows a code instead, which you paste into the app, and it writes that to claude.

The terms don't say whether an app may pass that code on, so ask Anthropic before a version that signs Claude in this way goes out.

Any one of these signs it in without the app, in a container with Claude Code installed:

- Run `docker exec -it floqix claude` and follow its sign-in. Open the link it prints in a browser on any machine, sign in, and paste the code the browser shows into claude's prompt.
- Make a long-lived token with `claude setup-token`, and pass it to `docker run` as `-e CLAUDE_CODE_OAUTH_TOKEN=…`.
- Pass an API key to `docker run` as `-e ANTHROPIC_API_KEY=…`.

On a Linux host, Claude runs as the user, so if they've signed in to Claude Code there, there's nothing to do. Otherwise the app signs it in there in the same way, as Add a host's last step or from a chat, or they run `claude auth login` there themselves.

## Keep in mind

- The managed settings file keeps history ten years, as claude otherwise deletes a session's history 30 days after its last use. But when the account claude signs in with gets settings from its organization's admin console, claude reads those in place of the file, and history goes after 30 days unless they set `cleanupPeriodDays`.
- The host server keeps every event of a process until the app forgets the process (`forget`), so the app forgets each one once it has its end, or the next time it connects.
- Anything that runs as `claude` in the container can reach the host server's socket, the commands claude runs included, and so could write to or end any session's claude. That's no more than it could do already, as `claude` owns every file there, including each session's history.
- The same goes for the SSH server's keys, in the `floqix-server` volume: what runs as `claude` could authorize another key. An app's key already runs claude with any arguments, so it gives no more than that.
- With `sudo`, anything that runs as `claude` can be root in the container. It's root there alone: the container isn't privileged and has no Docker socket, so on the host it can do no more than root in any container Docker creates, which is what a container's main program runs as by default.
- The SSH server is Debian's OpenSSH as of the image's build, and a package install doesn't update itself: a host gets its fixes when its container is recreated from a newer image, which running the app's command again does.
- On a host that the internet can reach, anyone can try to log in on port 2222, and only the authorized app keys can. Its log has a line for each attempt, so `setup` keeps the container's log to 30 MB.

## Checking a change

Run the tests and the type check, here and in the toolbox (see "Working on the server"). Then check the image end to end with `npm run check`, which needs Docker running, or in the toolbox: `docker compose -f host/toolbox/compose.yaml run --rm toolbox check`, from the repository's folder. `scripts/check.ts` builds the image under a name of its own, so a real one isn't touched, starts a container from it, and checks that:

- the host server is the container's main program, under tini, as the `claude` user;
- the image has no Claude Code, and the host server, asked to start a claude, says so;
- the host server installs Claude Code with Anthropic's own installer, which downloads it for real, so the check needs the internet;
- Claude Code runs then: `claude --version`, `claude -p hi`, which says it isn't signed in, and claude's interactive screen, given a terminal by `script`;
- the `claude` user installs a package with `sudo`, without a password, and has `sudo` in the container that setup creates too;
- the host server runs claude for a connection and sends what it does, and sends the same events again to a second connection;
- claude's sign-in has the app open its page, and answers the browser that the server brings back to it, here with a made-up code, which signs no one in;
- a claude started as the app starts it keeps running through a dropped connection. The next connection sends it a message, twice, as the app sends again what it isn't sure arrived, and claude takes it once. That connection gets everything it missed;
- the host server's tests pass in the container;
- `host-server setup`, run as the app's command runs it, starts a container with the SSH server published, as `claude`, and prints the line with its port and the SSH server's host key;
- an app's key logs in over SSH and reaches the host server, which answers hello, as `floqix`, and as `claude` as older apps do, and a command it asks for runs `host-server connect` instead, which says that this is the container. Forwarding, a key that isn't authorized and root are refused;
- setup run again keeps the container, and authorizes a second app's key beside the first;
- setup piped a pairing code, as the app's command pipes it, authorizes a third app's key and prints no line, and that app, logging in for the first time, gets the proof of the code for the key ssh showed it, once;
- setup recreates a container from before, keeping its volumes and what it was given with `-e`, and when the port is already in use, says so and leaves the one before as it was;
- `docker stop` takes a moment, as the server ends each claude itself;
- once the container is recreated with the same volumes, Claude Code, Claude's sign-in file, git's settings in the home folder and the server's records are still there;
- the host server updates Claude Code as that container starts.

It removes its image, containers and volumes when it ends, as it does when it fails or is stopped. If one is killed, `npm run check -- --clean` removes what it left. That also removes whatever a check that's running has made, so run it only when no other check runs. When you're done, if Docker Desktop wasn't running before, stop it with `docker desktop stop`.
