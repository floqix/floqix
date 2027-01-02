# remote-hosts

The end-to-end tests of remote hosts. As the user asked, GitHub tests both kinds of host, containers and SSH hosts, as realistically as it can: the app sets each up and runs a session there for real, and what can go wrong at each step goes wrong for real too, so for a port that's in use, another program listens on it. They use the app as the tests in the folder above do (see `../CLAUDE.md`), but without its mocks (`--mock-hosts` and `--mock-claude`), and they check what it says, and what its command prints on the host, rather than screenshots.

## On GitHub's runners alone

They take ports, change `/etc/hosts`, create and remove containers and networks, and have Linux run out of memory, which would break whatever else uses the machine, such as the user's own container (see "Testing beside the user" in the repository's `CLAUDE.md`). So they run only on a machine that's thrown away after, one of GitHub's own runners, and `ThrowawayMachine` stops them anywhere else before they change anything. Never work around it.

- The `remote-hosts` job in `.github/workflows/e2e.yml` runs them on each pull request that the end-to-end tests run on, in three parts, each on a runner of its own. Node gives each part its share of the files, so a new file needs no change there.
- To run them on a branch before its pull request, push it and start the workflow: `gh workflow run e2e.yml --ref <branch>`. While you write a test, it's quicker to push a scratch branch with a workflow of its own, started by `push`, that runs its file alone, and to delete the branch once you're done.
- Here you can check their types (`npm run typecheck`), and `npm test` runs the tests of those classes in `lib/` that change nothing.
- What a test does to the runner goes through `Docker`, or asks `ThrowawayMachine.check()` first, as `HostsFile` does. What it creates in Docker has a name that starts with `test-`.

## What's real, and what's a mock

- **The app** is the one that `npm run build` built, with its window shown, on a virtual display, as a hidden one opens no links. Its page takes the window to have the focus, whichever window has it, as a menu closes once its window loses the focus, and the apps of the tests that run side by side take it from each other. It finds the runner's own programs, such as ssh, but on a PATH of the test's (`LocalPrograms`), so that a test can uninstall one.
- **A host** is a Linux host with systemd, OpenSSH's server and a user, `dev`, who may use `sudo` (`TestHost`): a container in the runner's Docker, on a network of the test's own, which for the app's container has a Docker of its own inside. The test does there what you do: it logs in over SSH and runs the command that it copied from the app, in a terminal.
- **What the command downloads**, and the host server as it updates itself, is this checkout's own, as a release would publish it: `site/host.sh`, the host server's archive, and the container's image. The last two are there in two versions, which differ in their number alone (`HostServerVersions`), so that a test can have a newer one come out (`TestBed.publishNewer`).
- **Claude Code** is the one that Anthropic publishes, unchanged, installed with Anthropic's own installer.
- **The browser** is the runner's Google Chrome, without a window, which goes to the links that the app opens.
- **The internet** is `MockInternet`, which answers the hosts' DNS and HTTPS requests, with a certificate that they trust. It leaves them to the real sites but for these: `floqix.com` and `ghcr.io`, which publish what the command downloads; Anthropic's, which are the mock Claude server; `downloads.claude.ai` and `nodejs.org`, which it mirrors, so that each runner downloads a file from them once, trying again when that fails, as the runner's connection does now and then; and any that a test breaks down. The app's own few requests don't come to it, but to the mocks of all the end-to-end tests (`lib/main-process/mocks.ts` in the folder above), such as the one for the latest version of the host server, which `TestBed` has them answer as `MockInternet` would.
- **Claude's server** is a mock (`MockClaudeServer`), as the user suggested, with an account of its own to sign in to, so no test needs a real one. It answers by Anthropic's own hostnames, so claude signs in and works as it does with the real one, and its model repeats each message it gets, which shows that it went all the way there and back. A test can have it use tools first, such as to write a file (`ModelReplies.useTools`), and can read which model and effort level claude asked for with a message (`MockClaudeServer.requests`).

What they can't show is a real boot, SELinux, any distribution but Ubuntu (`npm run check:ssh-host` in `app/host/` has Fedora too), a cloud's own network, and a local machine that runs Windows or macOS.

## What they check

Each file is about one step, from the address you enter to a session that Claude works in, and what can go wrong there:

- `host-setup.test.ts`: all the steps, with nothing going wrong.
- `local-machine.test.ts`: Docker on the local machine, for a container there, and OpenSSH's client, for any other host.
- `unreachable.test.ts`: a host that the app can't reach.
- `port-in-use.test.ts`: another program on the host's port.
- `setup-command.test.ts`: the command on a host that lacks something it needs, such as systemd, Docker or OpenSSH's server.
- `mounted-folder.test.ts`: a folder of its host's to mount in a container, on a remote host and on the local machine: one that isn't there yet, and a container that's there already, which is recreated for it. An SSH host has none.
- `downloads.test.ts`: what the command downloads, when it doesn't come, or doesn't fit on the disk.
- `pairing.test.ts`: something else at the address than what the app waits for, such as the other kind of host.
- `claude-install.test.ts`: installing Claude Code.
- `claude-sign-in.test.ts`: signing Claude in.
- `sessions.test.ts`: a session on a host that goes wrong while Claude works there, or before your next message.
- `model-and-effort.test.ts`: the model and effort level that a chat's pickers show, which have to be those that claude there asks its server for: as Claude Code's settings on the host give them, once you've picked others or typed /model and /effort, while `CLAUDE_CODE_EFFORT_LEVEL` sets the level there too, for a message queued behind /effort, and once the settings have changed while the app was closed.
- `changes.test.ts`: a change that Claude asks to make to a file there, which the chat compares with the file before you allow it.
- `floqix-folder.test.ts`: the `.floqix` folder of a project there, with its copies of what you've added on the local machine, Resync on the Skills page, once one has changed on either machine, and what Claude there has of them: a skill while it's on in the project, and not once you've turned it off, one that you turned on while it worked, or resynced, from your next message on, the first even once the app was closed, and an MCP server that's set up there rather than the copy of yours by its name.
- `host-server-update.test.ts`: updating the host server on a host from the app's Hosts page.

As the user asked, containers and SSH hosts share all of it: each test runs for both (`HOSTS` in its file), but for those about something that only one of them has.

## Writing a test

`TestBed.make(t)` gives a test all that it has to itself: a network, the internet as its hosts see it, the local machine's programs and browser, and the hosts and the app that it starts. `addHost`, `connectHost` and `openSession` start one at the step it's about.

- Have things go wrong on the host or on the internet, never in the app, and by what causes them outside a test. `MockInternet.breakDown` has a fault, one of those in `faults/`, be wrong with a site; a `TestHost` can have another program listen on a port, lose its connections, fill its disk, reboot, run out of memory, or lose its host server; and `LocalPrograms`, `TakenPorts` and `HostsFile` change the local machine. Add what's missing to the class that it's about.
- Go on until it works again. When holds the whole story: what goes wrong, what the app says of it, what you then do about it, and the step being done. Then compares all that was said in one assertion.
- They compare it word for word, so a change to what the app, its command or the host server says changes these tests too.
- Wait for what the app says, never for a time. Once a host has been offline, or the app has opened again, wait for `chat.online()` before you send a message, as the text box keeps it until then.
- Wait for `chat.turnEnded()` before you close the app after a reply, unless the test is about a session that's at work then. Claude's reply shows a moment before its turn ends, and an app that closes in between leaves claude running on the host. The app then goes on with that claude, which still works with the model it started with, whatever has changed in Claude Code's settings.
- The tests in a file run side by side, and share only the runner. So one that takes something of the runner's, such as a port, takes one that no other test does, as `claude-sign-in.test.ts` does. Take a port below 22000: the runner's own programs pick theirs from there to 31999, as `e2e.yml` has them do, which leaves those from 32768 up to claude's sign-in on a host, as the app has to listen on the same port here as claude does there.
- Sign Claude in with `signIn`. claude picks one of some 7,000 ports for its sign-in, so the claudes of two tests' hosts pick the same now and then, and as only one of their apps can listen on it here, the other asks for a code, which `signIn` gives it, as you would. A test that's about how the sign-in goes opens the page and authorizes it itself, as `claude-sign-in.test.ts` does.
- Run a new test ten times or so on a scratch branch before it merges, as every pull request waits for these, and one that fails now and then holds them all up.

## Claude Code's version

The hosts get the version of Claude Code that the tests were last changed for (`VERSION` in `lib/mock-internet/sites/claudeCodeSite.ts`), as Anthropic releases a new one most days, and one that changes something shouldn't fail a pull request that has nothing to do with it. Only the daily run on `main` has them get the latest (`NEWEST_CLAUDE_CODE`), so that's where a new version fails first, in the issue which that run opens.

Then raise `VERSION` to it on a branch, and see what changed. When it's claude's own words, change them here, and in the app if it looks for them. When claude asks its server for something new, have the mock answer that as Anthropic's does. When the app no longer works with it, fix the app soon: hosts outside the tests have that version already.

## When one fails

- Its log has what the mock internet was asked in that test, with how it answered, and then the end of each host's own logs, the host server's among them.
- When a wait timed out, the error says what for, and what the app showed then is in the run's artifact for that part: `gh run download <run> --repo floqix/floqix --name remote-hosts-<part> --dir <a folder outside the repository>`.

## Its files

- `prepare/`: gets the runner ready, once, before the tests start (`prepare.ts`): the mock internet's certificates (`certificates/`), the hosts' images (`host-images/`), and what the mock internet publishes, the container's image (`container-image/`) and the host server's archive (`host-server-archive/`), each in the versions that `lib/hostServerVersions.ts` names.
- `lib/testBed.ts`: what a test has to itself, on a network of its own (`testNetwork.ts`).
- `lib/test-hosts/`: the hosts, with a class for each kind, for one that lacks Docker or systemd, and for the Docker of the local machine (`localDockerTestHost.ts`), all of which extend `TestHost` (`test-host/testHost.ts`, with a host's firewall and what its terminal shows); the app's host server on each (`host-servers/`); and a host's disk (`hostDisk.ts`).
- `lib/mock-internet/`: the mock internet (`mockInternet.ts`), with its DNS server, its web server, its sites, the mock Claude server among them, and the faults that a site can have.
- `lib/host-dialog/`: the dialogs about a host, the one that sets it up (`hostSetupDialog.ts`) and the one that updates it (`updateDialog.ts`), with what the two have in common (`hostDialog.ts`).
- `lib/signInPanel.ts`, `lib/chat.ts` and `lib/textField.ts`: the other parts of the app that the tests use, as you use them.
- `lib/localPrograms.ts`, `lib/browser.ts`, `lib/hostsFile.ts` and `lib/takenPorts.ts`: the local machine, with its programs, its browser, its `/etc/hosts` and its ports.
- `lib/throwawayMachine.ts`, `lib/docker.ts`, `lib/programs.ts` and `lib/preparedFiles.ts`: the runner itself, with its Docker, the programs that the tests run there, and what `prepare/` made.
