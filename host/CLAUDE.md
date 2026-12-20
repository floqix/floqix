# host

What runs on a host, another computer that a project's sessions run on (see "Projects on another computer" in `ui/src/components/sidebar/components/projects-section/CLAUDE.md`): `Dockerfile` makes the container, and `src/` is the host server, its main program. A snippet the app shows starts the container on a host and lets the app in (see `ui/src/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/CLAUDE.md`), and the app reaches the host server through SSH with a key of its own, or through docker itself when the container is on the app's own computer. The Dockerfile's comments say why each part is there.

## The container

Debian, with Claude Code, git and Node, and claude run as a user of its own, `claude`, not root, as is the host server, which starts it.

## The host server

The host server runs claude for the app, each claude a process the app names, and keeps it running whether the app is connected or not, as the app's connection drops whenever its computer sleeps or the network goes.

- The app reaches it with `docker exec -i floqix host-server connect`, which joins that command's input and output to the server's socket in the container, `/tmp/host-server.sock`: on another computer, as the one command the app's own SSH key may run there, which the snippet sets in the key's line in `authorized_keys`, with `restrict`, and on Linux through sudo, with a rule in `/etc/sudoers.d/floqix` for that one command; on the app's own computer, by running it there. Messages go a line of JSON each way, as `src/protocol.ts` says: the app's requests and their answers, and each process's events.
- The app's Add a host popup checks a host this way before it adds it, and says hello with its own copy of `PROTOCOL`, as the app's installers can't take this folder (see `hostCheck.main.ts` in the app's `add-host-dialog/lib/`). Change the two together.
- Every event of a process, a piece of its output, an error or its end, is numbered from 1 and kept in a file of the process's own in `/var/lib/host-server`. After a reconnect, the app asks for the events after the last it has (`attach`), and gets just those, then each as it comes. What the app writes to a process is numbered too, so it can send again what it isn't sure arrived, and the server writes it once.
- It runs claude with the arguments and folder the app gives, as the app runs claude on this computer (see `ui/src/components/claude-input/ClaudeInput.main.ts`), and passes on its output without reading it.
- When it stops, as on `docker stop`, it ends every claude and records how. If it's killed instead, the next server marks the ones that were running as lost.

Its files, in `src/`:

- `main.ts`: the `host-server` command. `host-server` serves, and `host-server connect` joins its input and output to the server.
- `server.ts`: the socket, and the requests each connection sends.
- `processes.ts`: the claude processes, their events and their input.
- `eventLog.ts`: a process's events, in its file.
- `protocol.ts`: the messages, which the app is to import too.

## Working on the server

In this folder, `npm install`, then `npm test` and `npm run typecheck`.

- It's TypeScript as the app's main process is (see "TypeScript" in `ui/CLAUDE.md`): Node runs it as it is, with no build, so use only TypeScript that can simply be removed, and import our own files with their `.ts` extension.
- It runs on Node's own modules and needs no packages, so the image has none. Keep it that way. `package.json`'s `"//"` key lists the packages that check it, with why each is there, as the app's does.
- The tests run a stand-in for claude, `src/fakeClaude.ts`, and share their helpers in `src/testing.ts`. They go into the image with the server, so they can run in a container on a host too: `docker exec <name> sh -c 'cd /opt/host-server && node --test "src/**/*.test.ts"'`.
- The server runs on Linux only, in the container, but the tests run on Windows too, where sessions here work. There a server listens on a named pipe, as Node does on Windows for what is a Unix socket elsewhere (see `socketPath` in `src/testing.ts`), and the test of a socket file left behind is skipped. So run them on Linux as well, in the toolbox (see `toolbox/CLAUDE.md`): `docker compose -f toolbox/compose.yaml run --rm toolbox test`, from the repository's folder.

## Building and starting it

The image builds from this folder. The app is to send it to a host as a tar archive over SSH, which `docker build` takes on standard input as the folder to build from: `tar -c --exclude=node_modules . | ssh <host> docker build -t floqix -`. Docker doesn't read `.dockerignore` from such an archive, so the archive leaves out `node_modules` itself. Here, in this folder, where `npm run build` runs the first of these:

```sh
docker build -t floqix .
docker run -d --name floqix --restart unless-stopped \
  -v floqix-claude:/home/claude/.claude \
  -v floqix-workspace:/workspace \
  -v floqix-server:/var/lib/host-server \
  floqix
docker exec -it floqix claude
```

- The volume `floqix-claude` is Claude Code's own folder: the sign-in, the settings and every session's history. `CLAUDE_CONFIG_DIR` points claude at it, so `.claude.json` is kept there too, and none of it is lost when the container is made again, from the same image or a newer one.
- The volume `floqix-workspace` holds the projects' folders, such as `/workspace/my-project`.
- The volume `floqix-server` holds the host server's record of each claude it runs, so the app can catch up on what a claude did while it was away, even after the container is made again.
- `--restart unless-stopped` has Docker start the container again after a crash, and when the host restarts.
- In Git Bash, an argument that looks like a Linux path, such as the folder after a volume's name, is rewritten into a Windows one before Docker sees it, so put `MSYS_NO_PATHCONV=1` before such a `docker` command.

## Versions

Pushing a version's tag, such as `v1.0.0` (see "Versions" in the repository's `CLAUDE.md`), has GitHub publish the image as `ghcr.io/floqix/floqix`, named after the repository, through `.github/workflows/release.yml`, before it makes the version's release:

- It runs `check` in the toolbox first (see "Checking a change"), and publishes nothing if that fails.
- It builds the image for both kinds of processor a host may have, x86 (amd64) and ARM (arm64), and Docker on a host pulls the one it runs.
- It tags the image with the version, its first two numbers, its first one, and `latest`: `1.0.0`, `1.0`, `1` and `latest` for `v1.0.0`. A host can stay on that one version, or follow the newest `1.0.x`, the newest `1.x.x`, or the newest of all.
- It builds the image afresh, so Claude Code in it is the newest on Anthropic's stable channel that day, and stays that version (see "Keep in mind").
- The image is public, like the repository, so a host pulls it with no sign-in, and its page is https://github.com/orgs/floqix/packages/container/package/floqix. GitHub makes every new package private, and has no API to change that, so it was made public by hand in its settings, https://github.com/orgs/floqix/packages/container/floqix/settings. It can't be made private again.

To run a version, put its image, such as `ghcr.io/floqix/floqix:1.0.0`, in place of `floqix` in the `docker run` above. The app's Add a host popup sets up a new host this way, with `latest`, in a snippet to paste there (see `ui/src/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/CLAUDE.md`), so a change to the `docker run` above goes there too.

## Signing Claude in

A host signs in once, with a sign-in of its own: this computer's is never copied there. Any one of:

- Run `docker exec -it floqix claude` and follow its sign-in. Open the link it prints in a browser on any computer, sign in, and paste the code the browser shows into claude's prompt.
- Make a long-lived token with `claude setup-token`, and pass it to `docker run` as `-e CLAUDE_CODE_OAUTH_TOKEN=…`.
- Pass an API key to `docker run` as `-e ANTHROPIC_API_KEY=…`.

## Keep in mind

- Claude Code comes from Anthropic's apt repository, on its stable channel, about a week behind the newest release. A package install doesn't update itself, so the container keeps the version of the image's last build. For a newer one, build the image again and make the container again from it; the volumes keep the sign-in and the history.
- The managed settings file keeps history ten years, as claude otherwise deletes a session's history 30 days after its last use. But when the account claude signs in with gets settings from its organization's admin console, claude reads those in place of the file, and history goes after 30 days unless they set `cleanupPeriodDays`.
- The host server keeps every event of a process until the app forgets the process (`forget`), so the app is to forget each one once it has its end.
- Anything that runs as `claude` in the container can reach the host server's socket, the commands claude runs included, and so could write to or end any session's claude. That's no more than it could do already, as `claude` owns every file there, including each session's history.

## Checking a change

Run the tests and the type check, here and in the toolbox (see "Working on the server"). Then check the image end to end with `npm run check`, which needs Docker running, or in the toolbox: `docker compose -f toolbox/compose.yaml run --rm toolbox check`, from the repository's folder. `scripts/check.ts` builds the image under a name of its own, so a real one isn't touched, starts a container from it, and checks that:

- the host server is the container's main program, under tini, as the `claude` user;
- Claude Code runs: `claude --version`, `claude -p hi`, which says it isn't signed in, and claude's interactive screen, given a terminal by `script`;
- the host server runs claude for a connection and sends what it does, and sends the same events again to a second connection;
- a claude started as the app starts it keeps running through a dropped connection. The next connection sends it a message, twice, as the app sends again what it isn't sure arrived, and claude takes it once. That connection gets everything it missed;
- the host server's tests pass in the container;
- `docker stop` takes a moment, as the server ends each claude itself;
- once the container is made again from the same volumes, Claude's sign-in file and the server's records are still there.

It removes its image, container and volumes when it ends, as it does when it fails or is stopped. If one is killed, `npm run check -- --clean` removes what it left. That also removes whatever a check that's running has made, so run it only when no other check runs. When you're done, if Docker Desktop wasn't running before, stop it with `docker desktop stop`.
