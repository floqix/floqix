# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Folders

- `app/` holds Floqix itself, in `app/ui/` and `app/host/`, which have to stay side by side, as the app runs the host server's code from the folder beside its own, and its documentation, in `app/doc/`:
  - `app/ui/` holds the app, Floqix's desktop app, with its notes in `app/ui/CLAUDE.md`. Its commands, such as `npm install` and `npm start`, run in that folder.
  - `app/host/` holds what runs on a host, another machine that a project's sessions run on: the container that runs Claude Code there, and the host server, its main program, which runs claude for the app, with their notes in `app/host/CLAUDE.md`. Its `toolbox/` holds the toolbox, a container for testing, building and checking them the same way on any machine that has Docker. Its commands, such as `npm install` and `npm test`, run in that folder.
  - `app/doc/` is where the documentation will go. It isn't written yet.
- `e2e/` holds the end-to-end tests, which start the whole app and check it from outside, and which GitHub runs on Windows, macOS and Linux, with their notes in `e2e/CLAUDE.md`. Its commands, such as `npm test`, run in that folder.
- `docs/images/` holds the screenshots in `README.md`, with notes on taking them in `docs/CLAUDE.md`.
- `docs/logo/` holds the logo: the SVGs it's drawn as and the files the app, the site and GitHub show it in, with its notes in `docs/logo/CLAUDE.md`.
- `site/` holds the website, a home page in plain HTML, CSS and JavaScript with no build step, with its notes in `site/CLAUDE.md`. Its design is in `DESIGN.md`.
- `.artifacts/`, which git ignores and only the main checkout has, holds the pages sessions made for the user to look at (see "Artifacts").

## What goes in CLAUDE.md

Put each note in the deepest `CLAUDE.md` whose folder holds everything it's about, and keep each one, this file most of all, to what applies to its whole folder. Claude Code loads a `CLAUDE.md` when it reads a file in its folder or one below it, so a note placed higher than it needs to be is clutter in all the work it isn't about. A rule about the app goes in `app/ui/CLAUDE.md`, not here, and a rule about the files in `app/ui/src/components/ui/` goes in `app/ui/src/components/ui/CLAUDE.md`, not in `app/ui/src/components/CLAUDE.md`, which gets at most a line that points there.

As the user asked, this holds for the instructions they ask you to add to a `CLAUDE.md` too: unless they name the file, put each in the one farthest from the root whose folder still covers every case it could apply to, as each step closer to the root makes it noise in more work. A rule for every dialog in the app goes in `app/ui/src/CLAUDE.md`, as every component and page that could draw one is in that folder, rather than in `app/ui/CLAUDE.md` or here.

## Worktrees

Every session works in its own git worktree, never in the main checkout. Several sessions may be working at once, so `main` must always stay stable.

- Before you change any files, create a worktree with the `EnterWorktree` tool, named after the task, and work only there. The tool names the branch `worktree-<name>`. If the session started in a worktree, use that one.
- On Windows, `EnterWorktree` can create the worktree and then refuse to enter it, because the session's path and git's path are spelled differently (`c:\` against `C:/`). When that happens, call it again with `path` set to the worktree's path exactly as `git worktree list` prints it. Always call it with `name` first, even when you expect the refusal, because `path` only enters a worktree that already exists. Given a path that isn't a worktree yet, it stops to ask the user for permission, even in auto mode and with `EnterWorktree` allowed, and then fails anyway.
- As soon as the work is stable, merge it into `main` without waiting to be asked. Stable means the change is complete, and the build, tests, and lint pass and the app starts, for whichever of these the project has (see "Running the app" in `app/ui/CLAUDE.md`). If you can't get the work stable, don't merge: tell the user what's wrong.
- As the user asked, every change merges through a pull request on GitHub, which you open and merge yourself, without waiting for a review.
- To merge:
  1. In the worktree, commit and push anything left.
  2. Fetch and merge the latest `origin/main` into the branch, and resolve any conflicts there. If the right resolution isn't clear, ask the user. If anything came in, run the checks again, because two stable changes can still break each other.
  3. Push the branch, and open a pull request from it into `main`, titled for the change, with what changed and why in its description, as a commit message has them: `gh pr create --repo floqix/floqix --base main --head <branch> --title "<title>" --body-file <file> --label <label>`. As the user asked, every pull request takes one of four labels, which sort it in the version's release notes, on GitHub and on the website (see "Release notes" in `site/CLAUDE.md`): `new` for something you can do that you couldn't before, `improved` for something that works or reads better, `fixed` for a problem fixed, and `under-the-hood` for what someone using the app wouldn't notice, such as tests, refactoring, notes, skills for working on the repository, and the workflows. A change to what the app shows has its screenshots there too, before and after, and a change of any kind that was built from a design, such as a mockup, has the design there, as the user asked (see "Screenshots of what changes on screen" in `app/ui/CLAUDE.md`). As the user asked, opening it has GitHub run the end-to-end tests on it, on Windows and Linux, and you merge only once they pass: wait with `gh pr checks <branch> --repo floqix/floqix --watch`, in the background, as they take about 20 minutes, and up to 30 more on macOS when screenshots change. It says "no checks reported" for the first few seconds, and for good when the change has nothing they test, such as only notes or the website. If they fail, fix it and push the branch, which runs them again (see "On GitHub" in `e2e/CLAUDE.md`). As the user asked, never merge while a test fails or is flaky, even one that has nothing to do with the change, and don't re-run the tests until they happen to pass: fix the flaky test first, in a pull request of its own from `main`, merge that, and only then go back to the change. Then, as the user asked, merge the pull request on GitHub, not by pushing to `main`: `gh pr merge <branch> --repo floqix/floqix --merge`. `--merge` keeps the branch's commits as they are, where `--squash` and `--rebase` would replace them. GitHub merges a branch that's behind `main` too, as long as nothing conflicts, so fetch once more right before, for `main` to get only what was checked with all of it: if `git log HEAD..origin/main` lists anything, another session merged first, so go back to step 2, then push the branch again, which updates the pull request. The end-to-end tests that starts on GitHub needn't pass again first, or sessions that merge often would keep each other waiting: the checks you run here in step 2 are enough, unless you had conflicts to resolve in what the tests cover, and the daily run on `main` catches the rest. In auto mode, Claude Code can stop the merge when the user hasn't asked for it in the chat. If it does, leave the pull request open and ask them.
  4. Leave with `ExitWorktree` (`action: "keep"`), which returns you to the main checkout. If that checkout has no uncommitted changes, update it with `git pull --ff-only`. If it has some, someone is working there, so leave it alone.
  5. Check that no page you showed the user is only in the worktree (see "Artifacts"), then remove it with `git worktree remove <path>` (run `git worktree unlock <path>` first if git says it's locked). On Windows this can stop partway with "Permission denied", often because folders in it are marked read-only. Git checks that the worktree is clean before it starts deleting, so finish the job with `Remove-Item -Recurse -Force` on the worktree folder and on `.git/worktrees/<name>`. Then, once `gh pr view <branch> --repo floqix/floqix --json state` says `MERGED`, delete the branch locally with `git branch -d <branch>` and on `origin` with `git push origin --delete <branch>`. Deleted any sooner, the branch takes the pull request with it, closed rather than merged.
- The user reviews merged work afterwards. Any further changes, including fixes from that review, start in a new worktree.

## Artifacts

As the user asked, a page you make for them to look at is there for them to review once all else is done, so it has to outlast the code, the branch and the worktree you made it in. Keep it in `.artifacts/` at the root of the main checkout, named for what it shows, so they can tell it from the others there, and report it from there with `report_artifact`. A design review is built into that folder (see "Design reviews" in `app/ui/src/pages/CLAUDE.md`). Copy any other page there from your worktree with a shell command, such as `cp`, as Claude Code keeps your file tools out of the main checkout while you work in a worktree. Never replace or delete a page that another session made: the user deletes those they're done with.

## Commits and pushes

- Commit each time you finish a meaningful unit of work, such as a feature, a bug fix, a refactor, or a setup step. Don't wait to be asked, and don't let unrelated changes pile up into one large commit.
- When you do a major refactoring, such as moving every component onto a new set of shared styles, try to break it up into one commit per file, each saying what changed in that file, so each can be reviewed and reverted on its own. Order them so the app still builds and works after each one, such as the new shared file first and the check that enforces it last. Two files that can't change apart without breaking it share a commit.
- Write a commit message that says what changed and why: a short summary line in the imperative mood (for example "Add file tree panel", never "update" or "changes"), then a body when the reason isn't obvious from the diff.
- Push every commit to `origin` right after you make it.
- Stage files by name, never with `git add -A` or `git add .`, so another session's files can't end up in your commit.

## README

As the user asked, `README.md` stays true to the app, as it's what people read first on GitHub. When a change makes anything in it wrong or out of date, update the README in the same change. That includes a feature added, changed or removed, a change to how you install, run, build or test the app, a folder added to the repository, and something in its "Not built yet" being built. When what its screenshots show changes, take them again, as `docs/CLAUDE.md` says.

## Early development

As the user asked, people who download Floqix are told it's in early development, wherever they meet it: the README's note at its top, the website (under the hero's download button, beside the downloads, in the macOS and Linux notes and in its first question), each release's title and notes (`--title` and `--notes` in `.github/workflows/release.yml`; the version's tag and number stay three numbers, as the user chose), and the app (the banner an installed copy shows until you close it, and Settings' Updates tab). Each points to the issue form for a problem, `.github/ISSUE_TEMPLATE/problem.yml`. As the user asked, they say only that it's in early development, never to expect bugs. Keep them saying the same, and when the user says Floqix is no longer early, take it out of all of them in one change.

## Versions

Make a version only when the user says to: never on your own, not after a merge, and not because one seems due. A version is a git tag on `main`, `v` and three numbers, as in `v1.0.0`. If the user doesn't say which number, increment the newest version's minor version and reset its patch version to 0, as they asked: `v1.1.0` after `v1.0.0`, then `v1.2.0`. The newest is the first that `git tag -l 'v*' --sort=-v:refname` lists after `git fetch --tags`, as sorted as plain text, `v1.9.0` would seem newer than `v1.10.0`. Never move or delete a version's tag unless they say to. Pushing one to `origin` has GitHub publish the version, through `.github/workflows/release.yml`: the host's container image (see "Versions" in `app/host/CLAUDE.md`), then a release on the repository's Releases page that carries the app's installers for Windows, macOS and Linux (see "Installers" in `app/ui/CLAUDE.md`). If any of it fails, the version gets no release.

Before you push the tag, merge a summary of the version into `site/releases/summaries.json`: one or two sentences, starting "Floqix v1.9.0", that say what someone using the app gets, in the words they'd search with, from the pull requests labelled `new`, `improved` and `fixed` since the version before. As the user asked, write it and merge it without asking them to check it, as they review it once the version is out. The release on GitHub and the website's release notes both start with it (see "Release notes" in `site/CLAUDE.md`).

A release of the container image, the host's, is not a version: it publishes the image, and the host server for SSH hosts with it, but makes no tag, and the app gets no release. Start one only when the user asks for it, as "Versions" in `app/host/CLAUDE.md` says.

## Scope

Build the smallest thing that does what was asked. For a "hello world" or a starter, that means no build tooling, linters, TypeScript, or packaging unless the user asks for them. Mention a richer option in one line instead of building it, and don't adopt a framework or toolchain just because a project we draw on uses it.

## Containers and SSH hosts

As the user asked, sessions in a container and on an SSH host work the same, and share their code, wherever that's feasible. When the user asks for something for one of them, a feature, a fix or a change of wording, ask yourself whether it holds for the other too, whichever word they used. If it does, do both in the same change, without waiting to be asked: it's part of what they asked for, not beyond "Scope".

- Write it once, in what the two share, such as the host server and `HostClient`, which the app does everything on a host through, rather than once for each. Where they have to differ, keep the difference in one small place, as `HostClients` picks what connects the app to each: Docker or its SSH client. In `app/host/`, that's a folder for each kind (see "Where containers and SSH hosts differ" in `app/host/CLAUDE.md`).
- As the user asked, the two follow one model, and their code diverges only where it's absolutely necessary: where one can't do what the other does. That it's easier to write, or that the code already differs, isn't a reason. That goes for how each is set up, connected to and updated too (see "One model for containers and SSH hosts" in `app/host/CLAUDE.md`). Beyond that they differ only where the user chose so, such as the folder a new project there starts in, and what the app calls it (see "Projects in a container" in `app/ui/src/components/sidebar/components/projects-section/CLAUDE.md`). When you leave one out, tell the user which, and why.
- Check a change on both, or say which you didn't check.
- As the user asked, a pull request for any of this makes clear which it's for. Its title names them, "containers", "SSH hosts" or "containers and SSH hosts", never "hosts" alone, which could mean either. Its description starts with a line that says so, "Applies to: containers and SSH hosts", or "Applies to: SSH hosts only", with why the other is left out, and says which of them it was checked on, and how. Commit messages and what you tell the user name them the same way.

## Testing beside the user

As the user asked, no test does anything destructive to what they're using, and anything whose name starts with `test` is safe to test on. They develop Floqix while they work in it, so the containers, SSH hosts and sessions the app has are in use, the one you run in too, and breaking one stops the user and every other session there.

- You may change, break or remove a session whose name starts with `test`, a container whose name in Docker does, an SSH host whose hostname does, and what you made for a test of your own. That's `test` in lower case, as a session on a task takes the task's name, so one called "Test the installer" is real work. Take everything else as in use, even when it looks idle or you can't tell.
- When a test could be destructive, run it on a container or an SSH host you create for it, with a name that starts with `test`, such as `test-<worktree>`. That goes for a test that signs Claude in or out, changes its settings or a system file such as `/etc/hosts`, ends a process you didn't start, or stops, restarts, recreates or removes a container or its volumes. "Checking the app" in the `run-floqix` skill (`app/ui/.claude/skills/run-floqix/SKILL.md`) and "Checking a change" in `app/host/CLAUDE.md` say how to create one. Where you can't, as in a container, which has no Docker, ask the user for one.
- The command the app shows for a container runs `host-server setup`, which works on the container named `floqix`, the user's own, and recreates it when there's a newer image or another port, which ends every session in it. So on a machine the user works on, run neither without `-e FLOQIX_CONTAINER=test-<worktree>`, and give it a port of its own with `-e FLOQIX_PORT`, as the user's has 2222.
- Some faults reach every host on a machine, whatever the test's own are called: a program that takes port 2222, stopping Docker, filling its disk, `docker system prune`, tagging another image `ghcr.io/floqix/floqix`, and a change to the firewall, the network, the clock or the system's trusted certificates. Never cause one on a machine the user works on. Cause it on one that's thrown away after, such as GitHub's runner, and have the test check which machine it's on and refuse to start on any other, as the end-to-end tests of remote hosts do (see `e2e/remote-hosts/CLAUDE.md`).
- A `HOME` of its own doesn't keep a test away from Claude's sign-in. In a container, `CLAUDE_CONFIG_DIR` names the folder that holds it, so give the test a `CLAUDE_CONFIG_DIR` of its own too. On 25 December 2026, a mock `claude auth login` with only its own `HOME` replaced the sign-in in the user's container, and every session there failed with a 401.

## Coding style

As the user asked, how code in this repository is written, such as one public class in front of the code for each unit of work, classes rather than loose functions, the TypeScript we use, how files and folders are named, and how the app's components take props and write their classes, is in the `coding-style` skill (`.claude/skills/coding-style/SKILL.md`). Load it before you write, change or review code, and follow it.

## User-facing language and terminology

As the user asked, everything here goes by its established technical term, the word that the products and documentation for that kind of thing already use: a task has an ID, not a key, and a project's sessions run on a host, not on another computer. That holds for what the app shows, the README, the website, these notes, comments, the names in the code, commits and pull requests. The `user_facing_language` skill (`.claude/skills/user_facing_language/SKILL.md`) has the terms, and how to find one it doesn't have, and its `writing.md` says how to write anything people who use Floqix read: what the app shows, the website, the README and the rest of GitHub, and the release notes. Load it before you name something or write about it.

## Other projects and products

As the user asked, this repository's notes, comments, commits and pull requests say how our own thing works and why, never which other product does it the same way. Name another product only where the app works with it, or where its license asks for credit.

This repository is licensed under Apache-2.0 (see `LICENSE`). Before you take code, text, images or anything else from another project or product, open source or not, follow the `licensing` skill (`.claude/skills/licensing/SKILL.md`).
