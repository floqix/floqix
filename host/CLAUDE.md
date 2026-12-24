# host

What runs on a host, another computer that a project's sessions run on (see "Projects in a container" in `ui/src/components/sidebar/components/projects-section/CLAUDE.md`): `Dockerfile` makes the container, and `src/` is the host server, its main program. A snippet the app shows runs `host-server setup` on a host, which starts the container there and lets the app in (see "Setting a host up"), and the app reaches the host server through the container's own SSH server, with a key of its own, or through docker itself when the container is on the app's own computer. The Dockerfile's comments say why each part is there. As the user asked, what the app shows calls all this the container, never a host, so the server's messages that reach the app do too. On an SSH host, a Linux host where Claude runs directly, as one of its users, the app installs the same host server without the container, with the scripts in `linux/` (see "On a Linux host"), so a message that both send names neither.

## The container

Debian, with Claude Code, git and Node, and claude run as a user of its own, `claude`, not root, as is the host server, which starts it. So is the container's SSH server, OpenSSH's, which the host server runs too, on port 2222, once an app's key is let in (see `sshd_config`).

## The host server

The host server runs claude for the app, each claude a process the app names, and keeps it running whether the app is connected or not, as the app's connection drops whenever its computer sleeps or the network goes.

- The app reaches it with `host-server connect`, which joins that command's input and output to the server's socket in the container, `/tmp/host-server.sock`: on another computer, as the one command the container's SSH server lets the app's key run (see "Setting a host up"); on the app's own computer, with `docker exec -i floqix host-server connect`. Messages go a line of JSON each way, as `src/protocol.ts` says: the app's requests and their answers, and each process's events.
- The first time an app connects, it asks the server to prove the one-time pairing code the app's snippet gave setup (`pair`), before it trusts the SSH server's key (see "Setting a host up").
- The app's Add a container, a step of its New project, checks a host this way before it adds it, and pairs with a new one, and the app keeps a connection to each host it has this way, making it again whenever it drops (see `HostConnection` in the app's `src/lib/host-connection/`). Each says hello with the app's own copy of `Protocol.VERSION`, as the app's installers can't take this folder (see `HostServerConnection.PROTOCOL_VERSION` in `src/lib/hostServerConnection.main.ts`). Change the two together. The app's code imports this folder's types alone, which Node removes as it loads it, and its tests run this server itself (see `testHostServer.main.ts` in `src/lib/`).
- The app names each process after the copy of the app that started it, and as it connects, ends any of its own that nothing in it runs any more, such as those left when it last quit (see `HostProcessNames` in the app's `src/lib/`), leaving alone those of apps on other computers that use the host too.
- Every event of a process, a piece of its output, an error or its end, is numbered from 1 and kept in a file of the process's own in `/var/lib/host-server`. After a reconnect, the app asks for the events after the last it has (`attach`), and gets just those, then each as it comes. What the app writes to a process is numbered too, so it can send again what it isn't sure arrived, and the server writes it once.
- It runs claude with the arguments and folder the app gives, as the app runs claude on this computer (see `ui/src/components/claude-input/lib/tab-claude/tabClaude.main.ts`), and passes on its output without reading it.
- When it stops, as on `docker stop`, it ends every claude and records how. If it's killed instead, the next server marks the ones that were running as lost.

Its files, in `src/`, where a class's folder holds the classes only it uses (see "A class's folder" in the `coding-style` skill):

- `main.ts`: the `host-server` command. `host-server` serves, `host-server connect` joins its input and output to the server, `host-server setup` sets a host up, `host-server authorize` lets an app's key in, as setup runs it in the container, and `host-server run` runs a program with the user's own environment, as the app's setup of a Linux host runs claude.
- `loginEnvironment.ts`: the environment a terminal of the user's has, which the server takes on on a Linux host (see "On a Linux host").
- `server/`: the socket, and the requests each connection sends (`server.ts`), with the classes only it uses:
  - `incomingLines.ts`: the lines that come in on a connection, put together from the chunks they come in, as `server.ts` takes its requests.
  - `recordingConnection.ts`: a connection to the server for `server.test.ts`, which keeps each request with its answer.
- `processes/`: the claude processes, their events and their input (`processes.ts`), with the classes only it uses:
  - `listenerAttachment.ts`: a connection attached to a process, as `processes.ts` answers `attach`: where the process has got to, and the start of the connection following it.
  - `event-log/`: a process's events, in its file (`eventLog.ts`), with how it reads the file: where each line ends (`lineReader.ts`), and the text from one place in it to another (`fileRange.ts`).
  - `recordingListener.ts`: the listener `processes.test.ts` hands a process, which records the events it sends.
  - `interfaces/`: the interfaces only these use, such as `Process`.
- `refusal.ts`: the error a request is turned down with, saying why, which `server.ts` and `processes.ts` throw.
- `protocol.ts`: the messages, which the app is to import too. Their interfaces, such as `Requests`, are in `interfaces/`.
- `ssh.ts`: the container's SSH server, and the keys it lets in.
- `pairing.ts`: the one-time pairing codes that apps' snippets leave, and the proof of one that `pair` answers with.
- `stopSignals.ts`: the signals that tell the server to stop, such as `docker stop`'s, on which it stops once.
- `setup/`: `host-server setup`, which runs Docker through its socket (`setup.ts`), with the classes only it uses:
  - `docker/`: the calls of Docker's API that `setup.ts` makes through the socket, each named for what it does, such as starting a container or running a command in one (`docker.ts`), with the classes only it uses:
    - `dockerFrames.ts`: the frames Docker sends a command's output in, as `docker.ts` reads what `host-server authorize` prints in the container.
    - `triesLeft.ts`: the tries left at something tried until it works, as `docker.ts` asks Docker whether a command has ended.
  - `Container.ts`: the parts of what Docker says of a container that setup reads.
- `pipedInput.ts`: what was piped to a program, as the snippet pipes setup its pairing code, which `main.ts` reads for it.
- `setupProblem.ts`: what went wrong in `host-server setup`, said for the person who ran it.
- `interfaces/`: the interfaces of these files, each in a file of its own.

## Setting a host up

As the user asked, setting a host up takes one short command, the same on Linux, macOS and Windows, with the work in the image, which the app's Add a container, a step of its New project, shows with the app's own public key and a one-time pairing code in it (see `lib/hostSetup.ts` in the app's `add-host-step/`):

```sh
echo 3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5 |
  docker run -i --rm --pull always -u root -v /var/run/docker.sock:/var/run/docker.sock \
  ghcr.io/floqix/floqix setup "ssh-ed25519 AAAA… floqix-app"
```

In PowerShell, a string is piped in place of `echo`'s. On Linux it goes through `sudo`, after a line that installs Docker if it isn't there. It needs nothing of the host but Docker: no administrator on a PC, and nothing on the host's own system changes but its containers.

- `setup` runs in a container of its own, from the newest image, which `--pull always` fetches each time, as root, with Docker's socket, which it runs Docker through as the `docker` command would.
- It starts the `floqix` container as the `docker run` in "Building and starting it" does, with its SSH server published on port 2222, or on the port the app was given, which the snippet sets with `-e FLOQIX_PORT`. A `floqix` container that's there already stays as it is, if it's from this image with the port published; otherwise it's made again, keeping its volumes and what it was given with `-e`, such as a token for Claude. The new container starts before the old one goes, so when it can't, as when the port is taken, the old one starts again as it was, and setup says what to do.
- It lets the app's key in, with `host-server authorize` in the container, which keeps the keys let in before, one for each computer whose app adds the host, and says the container is ready. The app then connects by itself, at the address and port it was given, which setup doesn't guess: behind NAT or a firewall, only the user knows what reaches the host.
- The pairing code comes in on setup's input, which `docker run -i` hands it, rather than as an argument, which anyone on a Linux host could read as the command runs. Setup hands it to `host-server authorize` in its settings (`FLOQIX_PAIRING`), which no one else on the host can read either, and authorize keeps it for the app's key, beside the SSH server's keys, before it lets the key in. The first time the app signs in, trusting the key the server shows, it asks the host server to prove the code (`pair`), for a nonce of the app's own: an HMAC of the nonce and the server's own key, keyed with the code (`src/pairing.ts`). The app checks the proof against the key ssh showed it, and only then trusts that key, and it alone there. Something answering in the server's place has neither the code nor the server's key, so it can't make the proof. The server spends the code as it proves it, and lets it lapse 15 minutes after it kept it, so a code read later, as from a shell's history, is of no use.
- The snippets of apps from before pairing pipe setup no code, and run it with `-e "FLOQIX_NAME=$(hostname)"`, the host's name, which a container can't see. For them, setup prints the line they take back, as it did: `claude@<name>:2222,<address the internet sees>:2222` and the SSH server's key, the address from `https://checkip.amazonaws.com`.
- `FLOQIX_CONTAINER` and `FLOQIX_PORT` name the container and its port on the host in place of `floqix` and 2222, as `scripts/check.ts` sets them, and `FLOQIX_PORT=0` takes any free port.
- In a cloud, such as on AWS, the app reaches the host only once its firewall lets the port in, as an AWS security group does.

The SSH server (`sshd_config`, `src/ssh.ts`):

- It runs as `claude`, so it can sign in no one else, and the host server starts it only once a key is let in: a container nothing has been let in to takes no SSH connections.
- It takes keys alone, and a key that gets in runs `host-server connect` and nothing else, which the config says (`ForceCommand`) and so does each key's line in `authorized_keys` (`restrict` and a `command`): no shell, no other command, no terminal, no forwarding of any kind, no sftp.
- Its key and the keys it lets in are in `/var/lib/host-server/ssh`, in the `floqix-server` volume, so they stay when the container is made again, with the pairing codes not yet proved, in `pairing/`, which only `claude` can read. The image has no SSH keys of its own: the server makes its key the first time a key is let in.
- Docker's socket is root on the host, so only `setup`'s own container, which goes when it ends, has it, never the `floqix` container.

## On a Linux host

New project's Add a host sets up an SSH host: a Linux host where Claude runs directly, as one of its users, with that user's tools and files. The user runs one command there, which authorizes the app (`site/host.sh`, with its notes in `site/CLAUDE.md`), and the app does the rest over SSH, a step at a time (see `LinuxSetup` in the app's `add-linux-host-step/lib/linux-setup/`), with the scripts in `linux/`. It installs this same host server there, and runs it on a Node of its own.

What's on the host, all of it the user's:

- `~/.floqix` holds what the app installs: `bin/floqix`, the command that runs the rest (`linux/floqix`); `server/`, which has this folder's `package.json`, `src/` and `linux/`, and in `build` a hash of them all; `node/`, the Node it runs on; `data/`, the server's records; and `pairing`, the pairing code from the last command that ran.
- `~/.config/systemd/user/floqix.service` (`linux/floqix.service`) runs the server as a systemd service of the user's, from boot, as the command turned lingering on for them. So it runs whether they're logged in or not, and systemd starts it again if it stops.
- Claude Code is the user's own, in `~/.local/bin` when the app installed it, with Anthropic's installer, which has it update itself.

To take it all off a host but Claude Code: `systemctl --user disable --now floqix`, then `rm -rf ~/.floqix ~/.config/systemd/user/floqix.service`, and for the app's user, the commands at the top of `site/host.sh`.

How it differs from the container:

- The server listens at `/run/user/<uid>/floqix.sock`, in a folder only that user can open.
- A systemd service starts with almost none of the user's environment, so the server first asks their shell what a login sets, and takes that on (`LoginEnvironment`), for claude to find the same programs and variables as in their terminal. It asks once, as it starts, so a change to their startup files reaches Claude once `systemctl --user restart floqix` has run.
- `~/.floqix/bin/floqix connect` joins the app to the server. The line that authorizes the app's key runs it (see `site/host.sh`), on every host set up so far, so it has to stay there and keep working.
- The server is updated only when Add a host sets the host up again, which compares the hash of its files. It then restarts, unless a claude is running on it, which that would stop: the new files wait for its next start, or for the host to be set up again, which restarts a server that started before its files were installed. So a change to `Protocol.VERSION` leaves the app unable to use each Linux host until the user adds it again, at the same address, which keeps its projects, and restarts the server, as it doesn't answer the app. Tell the user when you merge one.

The scripts in `linux/`:

- The app sends each as one command: `setup.sh`, which has what they share, then the script's variables, which are the app's own, never text someone typed, and then the script (see `HostFiles` in the app). `/bin/sh` runs it as the user, so keep them to POSIX sh. A checkout on Windows gives them Windows' line endings, which the app takes out as it sends them.
- The app shows what a script prints as the output of its step. Two kinds of line it reads: `floqix$ <command>`, a command the script ran, and `floqix: <name> <value>`, a value for the app. A script that can't go on says why, and what to do about it, on the last line of its standard error, which the app shows as the reason the step failed.
- Each can run again: it says `floqix: found`, and changes nothing, when what it installs is there already.
- Each takes an SSH connection of its own, and some firewalls limit those, such as `ufw limit ssh`, which refuses the sixth within 30 seconds from one machine. The app then waits until the host accepts them again, saying so, but keep them few: a script that waits for something waits on the host, as `service.sh` does for the server to start, rather than have the app connect to ask. One that may wait for long, as `await-sign-in.sh` does, prints as it waits, which fails once the app has gone, so none is left running there.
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

- To get past signing in to Claude without an account, add `export ANTHROPIC_API_KEY=x` to `dev`'s `~/.profile`: `claude auth status` takes any key.
- Check a second distribution too, such as Fedora, as its packages and its `sshd` differ. No container can check SELinux, which Fedora enforces on a machine.
- `docker rm -f floqix-linux-host` removes it, and `docker image rm floqix-linux-host` its image.

## Working on the server

In this folder, `npm install`, then `npm test` and `npm run typecheck`.

- It's TypeScript, which Node runs as it is, with no build, as it runs the app's main process. Write it as the `coding-style` skill says (`.claude/skills/coding-style/SKILL.md`, at the repository's root): each file a class, each interface in a file of its own, and only TypeScript that can simply be removed.
- It runs on Node's own modules and needs no packages, so the image has none. Keep it that way. `package.json`'s `"//"` key lists the packages that check it, with why each is there, as the app's does.
- The tests run a stand-in for claude, `src/fakeClaude.ts`, and share their helpers in `src/testing.ts`, with `src/eventRecorder.ts`, which records a process's events as they come, `src/idSource.ts`, which gives each request a connection sends its id, in the tests and in `scripts/check.ts`, and `src/hostServerCommand.ts`, which runs the `host-server` command for `main.test.ts`. A helper that only one class's test uses is in that class's folder, such as `src/processes/recordingListener.ts` and `src/server/recordingConnection.ts`. They go into the image with the server, so they can run in a container on a host too: `docker exec <name> sh -c 'cd /opt/host-server && node --test "src/**/*.test.ts"'`. `scripts/check.ts` connects to the server in its container through `scripts/containerConnection.ts`.
- The server runs on Linux only, in the container, but the tests run on Windows too, where sessions here work. There a server listens on a named pipe, as Node does on Windows for what is a Unix socket elsewhere (see `Testing.socketPath` in `src/testing.ts`), so the test of a socket file left behind is skipped, as is the one of the SSH server's files' modes, which Windows doesn't give a file. So run them on Linux as well, in the toolbox (see `toolbox/CLAUDE.md`): `docker compose -f toolbox/compose.yaml run --rm toolbox test`, from the repository's folder.

## Building and starting it

The image builds from this folder. The app is to send it to a host as a tar archive over SSH, which `docker build` takes on standard input as the folder to build from: `tar -c --exclude=node_modules . | ssh <host> docker build -t floqix -`. Docker doesn't read `.dockerignore` from such an archive, so the archive leaves out `node_modules` itself. Here, in this folder, where `npm run build` runs the first of these:

```sh
docker build -t floqix .
docker run -d --name floqix --restart unless-stopped \
  -v floqix-home:/home/claude \
  -v floqix-claude:/home/claude/.claude \
  -v floqix-workspace:/workspace \
  -v floqix-server:/var/lib/host-server \
  floqix
docker exec -it floqix claude
```

- The volume `floqix-home` is the `claude` user's home folder, so what's kept there, such as git's settings, keys Claude makes, and tools installed there for that user alone, isn't lost when the container is made again, as the user asked that nothing be. A new one starts with what the image has there. Docker mounts it before `floqix-claude`, the folder in it.
- The volume `floqix-claude` is Claude Code's own folder: the sign-in, the settings and every session's history. `CLAUDE_CONFIG_DIR` points claude at it, so `.claude.json` is kept there too, and none of it is lost when the container is made again, from the same image or a newer one. It keeps a volume of its own inside the home folder's, as containers from before had only this one.
- The volume `floqix-workspace` holds the projects' folders. A project in the container works in `/workspace` itself, as the app's New project asks for no folder there (see `NewProjectDialog` in the app's `src/components/sidebar/components/projects-section/components/new-project-dialog/`).
- The volume `floqix-server` holds the host server's record of each claude it runs, so the app can catch up on what a claude did while it was away, even after the container is made again.
- `--restart unless-stopped` has Docker start the container again after a crash, and when the host restarts.
- What `docker run` is given after the image goes to `host-server`, as the image's entrypoint is `tini -- host-server`: given nothing, it serves, and `docker run --rm … floqix setup "<key>"` sets a host up (see "Setting a host up"), which makes the container as this `docker run` does, with port 2222 published, so a change here goes in `Setup.settings` in `src/setup/setup.ts` too.
- A container started this way takes no SSH connections, as nothing has let a key in, and nor does it publish the port: that's for `setup`.
- In Git Bash, an argument that looks like a Linux path, such as the folder after a volume's name, is rewritten into a Windows one before Docker sees it, so put `MSYS_NO_PATHCONV=1` before such a `docker` command.

## Versions

GitHub publishes the image as `ghcr.io/floqix/floqix`, named after the repository, through `.github/workflows/host-image.yml`. As the user asked, it does so with each merge that changes this folder, by hand when the user asks for a release of the container, and with each version, and numbers each image so that its first two numbers are always those of the app's version it goes with:

- With each merge that changes this folder, as a release of the container alone, numbered after the newest version with its last number one more each time: after v1.4.0, 1.4.1, then 1.4.2. It reads the numbers already out from the image's tags in the registry. A merge that changes only notes (`*.md`), or what the app installs on a Linux host (`linux/`), publishes nothing, as they aren't in the image, and a new image has the snippet make a host's container again, which ends the claude processes running in it. Nor does a merge that changes only the workflow, so that changing how images are published doesn't publish one.
- By hand, when the user asks for a release of the container, such as one after a merge that published nothing: `gh workflow run host-image.yml --repo floqix/floqix --ref main`, or Run workflow on the workflow's Actions page. It's numbered as a merge's image is, and built from `main` as it is then. Started on any other branch, it publishes nothing, so no branch's image becomes `latest`. A release of the container isn't a version: it makes no tag, and the app gets no release.
- With each version, when its tag, such as `v1.5.0`, is pushed (see "Versions" in the repository's `CLAUDE.md`), numbered as the version, 1.5.0, as `.github/workflows/release.yml` runs it before it makes the version's release. A version adds one to the middle number, so the merges after v1.5.0 publish 1.5.1, 1.5.2 and so on.

Each image is tagged with its number, its first two numbers, its first one, and `latest`: `1.4.1`, `1.4`, `1` and `latest`. A host can stay on that one image, or follow the newest that goes with the app's 1.4, the newest `1.x.x`, or the newest of all. `latest` is what the app's snippet pulls (see "Setting a host up"), so a host gets a change the next time the snippet runs there, without waiting for a version.

Each time:

- It runs `check` in the toolbox first (see "Checking a change"), and publishes nothing if that fails.
- It builds the image for both kinds of processor a host may have, x86 (amd64) and ARM (arm64), and Docker on a host pulls the one it runs.
- It builds the image afresh, so Claude Code in it is the newest on Anthropic's stable channel that day, and stays that version (see "Keep in mind").
- A newer run on `main`, a merge's or one started by hand, stops one still going, so the newest one's image is the one left as `latest`.
- The image is public, like the repository, so a host pulls it with no sign-in, and its page is https://github.com/orgs/floqix/packages/container/package/floqix. GitHub makes every new package private, and has no API to change that, so it was made public by hand in its settings, https://github.com/orgs/floqix/packages/container/floqix/settings. It can't be made private again.

To run a version, put its image, such as `ghcr.io/floqix/floqix:1.0.0`, in place of `floqix` in the `docker run` above. The app's Add a container sets up a new host with `latest`, the newest (see "Setting a host up"), so its snippet needs a version after v1.2.0, the first whose image has `setup`: with v1.2.0's, Docker says `exec setup failed`. Its pairing needs an image published after v1.4.0, as v1.4.0's and older ones have no `pair`: with one of those, setup prints the line to paste back, which the app no longer asks for, and the app says the container is from an older version.

As a merge publishes `latest`, it reaches every host set up from then on before any version does. So a change that the released app can't work with, such as one to `Protocol.VERSION`, which the app must match exactly (see "The host server"), leaves released apps unable to use those hosts until a version brings them an app that matches. Tell the user when you merge one, as only they can make that version.

## Signing Claude in

A host signs in once, with a sign-in of its own: this computer's is never copied there. The user asked whether the app could copy it in, as the container is their own: Anthropic's terms say developers "may not collect, store, or intermediate Claude.ai credentials or session tokens — sign-in to a Claude account must complete through Anthropic's own flow", whoever's computer it is, so the app doesn't (see "Authentication and credential use" at https://code.claude.com/docs/en/legal-and-compliance). They do let the user sign in to the unmodified `claude` there with their own subscription. Any one of:

- Run `docker exec -it floqix claude` and follow its sign-in. Open the link it prints in a browser on any computer, sign in, and paste the code the browser shows into claude's prompt.
- Make a long-lived token with `claude setup-token`, and pass it to `docker run` as `-e CLAUDE_CODE_OAUTH_TOKEN=…`.
- Pass an API key to `docker run` as `-e ANTHROPIC_API_KEY=…`.

On a Linux host, Claude runs as the user, so if they've signed in to Claude Code there, there's nothing to do. Otherwise they run `claude auth login` in a terminal there, which Add a host asks for as its last step, and then waits until `claude auth status` says they have (`linux/sign-in.sh` and `linux/await-sign-in.sh`).

## Keep in mind

- Claude Code comes from Anthropic's apt repository, on its stable channel, about a week behind the newest release. A package install doesn't update itself, so the container keeps the version of the image's last build. For a newer one, build the image again and make the container again from it; the volumes keep the sign-in and the history.
- The managed settings file keeps history ten years, as claude otherwise deletes a session's history 30 days after its last use. But when the account claude signs in with gets settings from its organization's admin console, claude reads those in place of the file, and history goes after 30 days unless they set `cleanupPeriodDays`.
- The host server keeps every event of a process until the app forgets the process (`forget`), so the app forgets each one once it has its end, or the next time it connects.
- Anything that runs as `claude` in the container can reach the host server's socket, the commands claude runs included, and so could write to or end any session's claude. That's no more than it could do already, as `claude` owns every file there, including each session's history.
- The same goes for the SSH server's keys, in the `floqix-server` volume: what runs as `claude` could let another key in. An app's key already runs claude with any arguments, so it gives no more than that.
- The SSH server is Debian's OpenSSH as of the image's build, and a package install doesn't update itself, as with Claude Code: a host gets its fixes when its container is made again from a newer image, which running the snippet again does.
- On a host that the internet can reach, anyone can try to sign in on port 2222, and only the app keys let in can. Its log has a line for each try, so `setup` keeps the container's log to 30 MB.

## Checking a change

Run the tests and the type check, here and in the toolbox (see "Working on the server"). Then check the image end to end with `npm run check`, which needs Docker running, or in the toolbox: `docker compose -f toolbox/compose.yaml run --rm toolbox check`, from the repository's folder. `scripts/check.ts` builds the image under a name of its own, so a real one isn't touched, starts a container from it, and checks that:

- the host server is the container's main program, under tini, as the `claude` user;
- Claude Code runs: `claude --version`, `claude -p hi`, which says it isn't signed in, and claude's interactive screen, given a terminal by `script`;
- the host server runs claude for a connection and sends what it does, and sends the same events again to a second connection;
- a claude started as the app starts it keeps running through a dropped connection. The next connection sends it a message, twice, as the app sends again what it isn't sure arrived, and claude takes it once. That connection gets everything it missed;
- the host server's tests pass in the container;
- `host-server setup`, run as the app's snippet runs it, starts a container with the SSH server published, as `claude`, and prints the line with its port and the SSH server's key;
- an app's key signs in over SSH and reaches the host server, which answers hello, and a command it asks for runs `host-server connect` instead. Forwarding, a key not let in and root are turned away;
- setup run again keeps the container, and lets a second app's key in beside the first;
- setup piped a pairing code, as the app's snippet pipes it, lets a third app's key in and prints no line, and that app, signing in for the first time, gets the proof of the code for the key ssh showed it, once;
- setup makes a container from before again, keeping its volumes and what it was given with `-e`, and when the port is taken, says so and leaves the one before as it was;
- `docker stop` takes a moment, as the server ends each claude itself;
- once the container is made again from the same volumes, Claude's sign-in file, git's settings in the home folder and the server's records are still there.

It removes its image, containers and volumes when it ends, as it does when it fails or is stopped. If one is killed, `npm run check -- --clean` removes what it left. That also removes whatever a check that's running has made, so run it only when no other check runs. When you're done, if Docker Desktop wasn't running before, stop it with `docker desktop stop`.
