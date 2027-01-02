# HostSetupSteps

The numbered steps that set a container or an SSH host up, which Add a container and Add a host show, the step New project goes on to once you've picked Container or SSH host (`AddHostStep`, see `NewProjectDialog`), and Reconnect on the Hosts page shows again (see "Reconnecting a container or host"). You enter the host's address, and the steps after it get the host server running there, connect the app to it, and install Claude Code and sign Claude in there, each ticking itself off as it's done.

As the user asked, the two are one step and one code, which takes the kind (`kind`), and they differ only where they have to (see "One model for containers and SSH hosts" in `app/host/CLAUDE.md`, at the repository's root). In the page that's the command, a line under it, a container's Advanced settings, and the few words each kind of host has (`HostKind`, in `src/lib/host-kind/`). So a change here is for both, and what's below holds for both unless it says which. As the user asked, it calls the one a container, never a host, and the other a host, never a container (see "Projects in a container" in `ProjectsSection`'s notes).

From a design review, the user picked this page, with every step there from the start, over a tab for each part, one step at a time, and going on to the project at once with Claude signed in from its chat, which a chat can still do (see "SignInCard" in `src/components/claude-input/components/message-list/components/turn/CLAUDE.md`). That review is in the commit that added it, `90d8213f`.

- As the user asked, every step the app takes shows, each ticking itself off with a green check, folded under its numbered step (see "What setting a host up and updating it share" in `src/components/CLAUDE.md`): on a remote host, reaching it, the container or host server listening on its port, and connecting; on the local machine, Docker, the folder to mount if you give one, the image and the container; then Install Claude Code, a numbered step of its own, and Sign Claude in, which waits until Claude Code is there. What the command does in your terminal on a remote host shows only there, as the app can't see it.
- As the user asked, there's nothing to press between the steps: the app looks for the host server from the moment it can, and goes on by itself once it answers. Nor does any step need a terminal but the command: the app installs Claude Code by itself, unless it's there already, and Claude signs in from here (see "ClaudeSignInPanel" in `src/components/CLAUDE.md`).
- As the user asked, a container's address can be the local machine's or a remote host's, and nothing asks which of the two it is: `localhost`, `127.0.0.1` and `::1` are the local machine, which the line under the title says, and any other address is a remote host's.
- On the local machine, the app starts a container itself: it finds Docker, downloads the container's image, saying how much of it has come, and starts the container, or connects at once to the one that's already here. While Docker isn't running, the page says what to do about it, and goes on once it is. It reaches that container through Docker, which takes no port, so a port you've changed from 2222 means you want what's on that port, such as the end of an SSH tunnel to a remote host, and the app then goes on as at a remote host's address.
- On a remote host, and for an SSH host wherever it is, you run one command. What the app finds at the address shows at the end of its field, so a wrong one shows before you go to the host. The address names the container or host.
- The app can't tell a command that hasn't run from an address or a port that doesn't reach the host, as both answer with nothing, so it keeps trying for as long as the page is open. Two minutes after you copied the command, longer than the download should take, it also says what to check.
- A container or host is added as soon as the app has connected to it, so it stays added however the dialog goes on. Until then, Back goes back to Add a container or host. After that, Sign in later goes on without signing Claude in, which a chat there asks for once it needs it. An install of Claude Code that's under way goes on meanwhile.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `address-wrong.png`: Add a container with an address that isn't valid, its field red and saying so.
- `code.png`: Use a code instead: the field for the code, with Sign in.
- `code-rejected.png`: a code Claude didn't accept: why, with both ways to sign in again.
- `container-advanced-section-collapsed-with-folder.png`: a container's Advanced collapsed, saying the folder that it mounts.
- `container-advanced-section-empty.png`: the same expanded, with no folder yet, and where one is mounted.
- `container-advanced-section-folder.png`: the same with the path of a folder on a remote host.
- `container-advanced-section-path-wrong.png`: the same with a path that isn't absolute, its field red and saying so.
- `container-empty.png`: Add a container before an address: the field empty, Advanced collapsed, the command with Linux and macOS or Windows (masked), the steps waiting.
- `install-failed.png`: Claude Code couldn't be installed: its steps open, with why and Try again.
- `installing-claude-code.png`: the container started, Claude Code installing, 2 of 4 steps done.
- `local-docker-stopped.png`: localhost found, but Docker isn't running, with what to do; Install Claude Code and Sign Claude in waiting.
- `local-downloading.png`: the container's image downloading on the local machine, with its progress bar.
- `remote-failed.png`: the container on a remote host from a newer version of Floqix: the steps open, with why and Try again.
- `remote-waiting.png`: a remote host found, waiting for the container on port 2222 once the command (masked) runs there.
- `sign-in.png`: the first three steps ticked off, Sign Claude in with both ways to sign in.
- `signed-in.png`: every step ticked off, Claude signed in as you@example.com.
- `ssh-host-connected.png`: the SSH host connected and Claude Code installed, scrolled down to Sign Claude in.
- `ssh-host-empty.png`: Add a host before an address: the Linux command (masked), the steps waiting.
- `ssh-host-waiting.png`: an SSH host found, waiting for the host server on port 2222 once the command (masked) runs there.
- `waiting-for-browser.png`: waiting for you to sign in on Claude's page, with Open the page again.

## Reconnecting a container or host

As the user picked in a design review, Reconnect on the Hosts page (see `src/components/hosts-page/CLAUDE.md`) opens these same steps on a container or an SSH host the app has already, with its address filled in, and starts at once. So a change to the steps is one to all three.

- The app first connects as it did before, with the key it has. The command shows only once it couldn't, as when the container or host server is gone or no longer knows the app's key, so where only Claude's sign-in failed, you just sign in again. The container on the local machine it starts again itself.
- You can type another address, for one that has moved. It can't be that of another container or host the app has, as the two would then end each other's sessions there.
- For a container, Advanced says which folder it has mounted, and takes another, or none (see below).
- It can be closed at any step: what's connected by then stays, and an install of Claude Code goes on meanwhile.

## The folder to mount in a container

As the user asked, the first step has an Advanced section for a container, under its host's address and port, with one text box: a folder of the host's to mount in the container, for Claude to work on what's in it (`ContainerAdvancedSection`). It's empty until you type a path there, and Advanced is collapsed until you open it. While it's collapsed, it says the folder at its end. What the container does with it is in "A folder of the host's" in `app/host/CLAUDE.md`, at the repository's root.

- As the user asked, it's always mounted at `/home/claude/mount`, which the line under the box says, and which isn't a setting.
- As the user asked, it's a text box, with no Browse… beside it.
- As the user asked, nothing looks for the folder as you type. It's looked for as it's mounted, and when it can't be, that fails and says why: on the local machine here, at a step of its own, and on a remote host in the terminal that the command runs in, which the app can't see, so the page goes on waiting. On the local machine the app looks for it itself, just before, as Docker Desktop on Windows creates an empty folder where there's none. As you type, the box says only what's wrong with the path alone: that it isn't absolute, or on a remote host, that it has a `"`, `$`, `` ` `` or `!` in it, which the shells there don't all take as it is. Until that's put right, the command leaves the folder out.
- From a design review, the user picked one folder under the address, and had it go in Advanced. They turned down a list of folders in the step that starts the container, each at a path of its own there and read-only if you like; a third tile beside Container and SSH host, for a container with your folders, as they want no kinds of container that differ only in their settings; and picking the folder with each project. That review is in the commit `58c740d59`.
- Docker mounts a folder only as it creates a container, so one that's there already is recreated for it, which stops the sessions running there and loses what Claude installed there with `sudo`. On the local machine, the step that starts the container asks first, with Recreate the container, and your answer is for that folder alone. A container that the app has just created here is recreated without asking, as nothing runs in it yet. On a remote host, running the command is your answer.
- The folder can still be changed once the app has connected, where the address can't, as on the local machine that's done before you've had time to open Advanced. Another folder starts over from the second step, and stops an install of Claude Code or a sign-in that's under way, as both run in the container that's recreated.
- To mount another folder later, or none, you add the container again, which keeps its projects, or Reconnect it. So that's an exception to "Consistency" in `src/CLAUDE.md`: the container's page doesn't offer it, as it takes the steps here again, and on a remote host its command.
- The command has another pairing code for each folder, so the app connects only to the container that has the folder mounted, never to the one from before (see "Pairing with the host").
- An SSH host has none of this, as Claude works in the host's own folders there.

## The command for a container

- As the user asked, the address and the port are only where the app connects, and are yours to set: behind NAT or a firewall, only you know what reaches the host, so the app guesses neither. The container's SSH server listens on every address the host has, so the command takes the port alone, and leaves it out when it's 2222.
- As the user asked, it's one short command, the same on each operating system, with the work in the container's image: `docker run` of `host-server setup` (see "Setting a host up" in `app/host/CLAUDE.md`, at the repository's root). So nothing changes on the host but its containers, and no step needs an administrator. On Linux it installs Docker first if it isn't installed; a Mac or a PC needs Docker Desktop running, and the two take one command between them. The container keeps the projects, Claude's sign-in and history, and its home folder in volumes, so none of them is lost when the command runs again and recreates it. Only what Claude installed there with `sudo` is (see "The container" in `app/host/CLAUDE.md`).
- As the user asked, it shows whole, wrapped, never folded to its first lines, so you see all you're about to run (see "Consistency" in `src/CLAUDE.md`).
- As the user asked, it's copied as one line, with Copy or as what you select in it: many terminals stop to ask before they paste a line break, as Windows Terminal does in PowerShell, and some ask about one at the end, a tab or another control character too, so it has none. Two ask anyway: elementary OS's Terminal at any `sudo`, `|` or `;`, so at every command, which pipes its code, and ConEmu at more than 200 characters, which each command has, with the app's key.
- It runs the latest image GitHub publishes, `ghcr.io/floqix/floqix` (see "Versions" in `app/host/CLAUDE.md`, which also says who can pull it, and which images have `setup` and pairing), so what it does is in the image, and only the command is here.

## The command for an SSH host

- As the user asked, it's for Linux alone, and asks for no username: the command gives whoever runs it a second name there, `floqix`, which the app logs in as (`SshHostCommand`). So whoever runs it is who Claude runs as, which the line under the command says. It downloads a script from floqix.com and runs it with `sudo` (see "On an SSH host" in `app/host/CLAUDE.md`).
- What it downloads, Node.js and the host server, shows in the terminal it runs in. Connecting, installing Claude Code and signing in show here, as for a container.
- The port is that of the host server's own SSH server, 2222 unless you change it, not that of the host's own SSH server, 22, which has no part in this. A port below 1024 is refused, as only root can listen on one.
- Adding a host again, at the same address and port, keeps it with its projects. It updates its host server too, though Update on the Hosts page does that with nothing to run there (see `src/components/hosts-page/components/update-host-dialog/CLAUDE.md`), and it sets up a host from before the app could set one up. One added when the app used the host's own SSH server, on port 22, is matched by its address alone, and moves to the new port (see `HostList` in `src/components/sidebar/services/sessions/`).
- It took the place of a setup the app ran over the host's own SSH server, shown in three chapters. The user asked for one model instead, so don't bring back a step that logs in there, or that runs anything but `connect`.

## Pairing with the host

As the user asked, the app connects to a container on a remote host, or to an SSH host, by itself once its command has run, with no line to paste back. The command carries the app's public key and a one-time pairing code, a new one each time the page opens and for each folder to mount, which it pipes to setup rather than passing it as an argument, so the code never shows in the host's list of processes. The host server generates its SSH server's own host key. The app logs in there and asks the host server to prove it knows the code, with a proof tied to the host key it was shown (see `app/host/src/pairing-codes/pairingCodes.ts`). Only then does the app trust that host key, and that one alone there from then on. The host server spends the code as it proves it, and the code expires 15 minutes after the command ran, which the page says, as running the command again is what helps.

- The user picked this, for a container, over the app generating the container's host key and passing it in, which would have sent a private key through the clipboard and the terminal's history, and replaced it each time the app on another machine was authorized. The user asked whether the code could leak the same way: someone who had it could pose as the container, but only on the app's first connection, before the code is spent, and only from between the app and the container, where a leaked private key would work against every connection, for good.
- When something answers on the port but hasn't authorized the app's key, the page says that the command does that, and to enter another port if something else on the host is using this one.

## How the app reaches a host

- As the user asked, it takes no relay: the app reaches the container on the local machine with `docker exec`, and one on a remote host, or an SSH host, over SSH.
- After a security review, the user picked SSH with a key of the app's own over the container accepting connections of its own kind. The first commands authorized that key on each operating system's own SSH server, and failed on a PC without an administrator, so the user asked for one short command that works the same everywhere, with the work in the image: the container runs an SSH server of its own, on the port you give, which `host-server setup` publishes on the host. As the user asked, an SSH host has the same one. The app generates its key once, in its data folder, and that server authorizes it for the app's connect command alone, so it can't open a shell, a terminal or a tunnel. The app logs in with that key alone, reading none of your SSH settings, and trusts only the host key of the host it paired with.

To try all of it with no Docker and no host, start the app with `--mock-hosts` (see "Checking the app" in the `run-floqix` skill).
