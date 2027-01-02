---
name: release
description: Make a version of Floqix, such as v1.12.0, once the user asks for one. First check the pull requests merged since the last version against the documentation, and update a page, add one, or write one again where they call for it. Then write the version's summary, push its tag, which has GitHub publish the installers, the container's image, and the website with the documentation, and check what came out. Use it whenever the user types /release, or asks in any words to release, ship, publish, cut or tag a version of Floqix. Never start it yourself, such as after a merge or because a version seems due. Not for releasing the container's image alone, or for publishing only the website.
argument-hint: "[version, such as 2.0.0]"
---

# Release

The user asked for a version, and that covers all of it, up to the version being out. So don't stop on the way to have them check something, the summary included, which, as they asked, they review once it's out. Stop only where this says to ask, or when `main` isn't fit to release.

## 1. Settle what goes in

1. **The number.** Take the one the user gave. Otherwise, as they asked, increment the newest version's minor version and reset its patch version to 0: `v1.1.0` after `v1.0.0`, then `v1.2.0`. The newest is the first that `git tag -l 'v*' --sort=-v:refname` lists after `git fetch --tags`, as sorted as plain text, `v1.9.0` would seem newer than `v1.10.0`.
2. **The pull requests to check.** They start after the commit in the newest line of [docs-checks.md](docs-checks.md), where the last check stopped, and end at `main` as it is now. Note that commit too, as `main` moves while you work:

   ```sh
   git fetch --tags origin
   git rev-parse --short=9 origin/main
   range=<the commit in that line>..<the one this prints>
   for number in $(git log --first-parent --reverse --format=%s "$range" | sed -n 's/^Merge pull request #\([0-9]*\) .*/\1/p'); do
     gh pr view "$number" --repo floqix/floqix --json number,title,labels --jq '"#\(.number) [\([.labels[].name] | join(", "))] \(.title)"'
   done
   ```

   Go by commits, not by the numbers, which aren't in the order that pull requests merge in: #367 merged after #375.
3. **The tests on every system.** A pull request's tests leave out macOS unless it changes a screenshot, so what has merged since the last daily run on `main`, which has all three systems, may not have been tried there. Unless the newest run that `gh run list --repo floqix/floqix --workflow e2e.yml --branch main --limit 3` lists has all that changed in `app/`, start one now: `gh workflow run e2e.yml --repo floqix/floqix --ref main -f macos=true`. It takes one to two hours, which the documentation's check fills. What merges meanwhile has passed on Windows and Linux, in its own pull request. That does for most of it, but once something broad has merged, such as new folders for much of the app's code or a new version of Electron, start another run, and go by that one. If a test fails or is flaky, fix it first, in a pull request of its own, as before a merge.

## 2. Check the documentation

As the user asked, each release first finds out whether what has merged calls for an update to the documentation, a new page, or a redo of one.

**Do it once, for the list as you took it.** Other sessions go on merging while you work, and starting over for each of them would never end. What they merge from now on goes out with this version all the same, as whoever changes what the app does updates the documentation with it (see "README and documentation" in the repository's `CLAUDE.md`). This check is for what that missed, and for theirs it's the next release's, which starts where this one stopped.

For each pull request in the list:

1. **What does it change for someone who uses Floqix?** Its description says (`gh pr view <number> --repo floqix/floqix`), and where it doesn't, its diff does. Most that are `under-the-hood` change nothing for them.
2. **What do the pages say about that now?** Search for the words that the app has for it, `git grep -n -i '<words>' -- app/doc/pages docs/guide.md README.md site/index.html`, and read what has them. The pull request may have changed it already. Go by the app, not by the description, as a later one may have changed it again.
3. **So what does it call for?**

   | It calls for | When |
   | --- | --- |
   | Nothing | What someone sees and does is what the pages say. That goes for a fix to something that no page mentions. |
   | An update | A sentence, a step, a row, a limit or a picture is no longer right, or the page that has the subject leaves out what's new in it. |
   | A new page | The app has a page, or a branch of one, that the documentation has none for, or there's something new that someone would look up by itself, with a screen or steps of its own. "Which pages there are" in `app/doc/CLAUDE.md` says where it goes, and "Still to come" there may have its title. |
   | A redo | A feature works so differently that its page, patched, would read as the old one with exceptions: other steps, or another screen at its top. Write the page again from the app, in the same file, as its name is its URL. |

**Then see which screens changed,** whatever the descriptions say. The end-to-end tests keep a reference screenshot of each screen they reach, so this lists them: `git diff --name-status <the same range> -- 'e2e/screenshots/*-win32.png'`. Where a page shows one of them, take its pictures again (see "The pictures" in `app/doc/CLAUDE.md`), and read the words around them. Keep a new picture only when it shows something else. A timer, or a code that's made at random, comes out differently each time, and so do some edges, and a picture changed for that alone would change the date of its page.

**Make the changes** in a pull request of their own, before the version's, as "Writing a page" in `app/doc/CLAUDE.md` says. Its label is `improved`, and its description says which pull requests called for what.

**Note where you stopped,** in a line at the top of the table in `docs-checks.md`: the version, the last pull request in your list, its merge commit, and what the check led to. It goes in the same pull request as the changes, or in the summary's when nothing called for one.

## 3. Write the summary

One or two sentences that start "Floqix v1.12.0" and say what someone using the app gets, at the top of `site/releases/summaries.json`. The release on GitHub and the release notes on the website both start with it.

- **It's about all that goes out,** so its list starts at the last version's tag and ends at `main` as it is by now: run the command in step 1 again, with `range=v1.11.0..origin/main`. For what merged after the documentation's check, the titles and labels do, and the description of one that belongs in the summary.
- **What leads** is in the `product_features` skill, and how to word it is under "Release notes" in the `user_facing_language` skill's `writing.md`. Name what it can't do yet, when someone would otherwise expect it.
- **Each pull request needs one of the four labels,** or the notes list it under Other changes. Give one to any that lacks it: `gh pr edit <number> --repo floqix/floqix --add-label <label>`.

Write it in a worktree called `release-1.12.0`. Its pull request is called "Summarize v1.12.0 for its release notes", with the label `under-the-hood`. Merge it once its checks pass, even while the tests from step 1 still run. That settles what the version has: what merges after it is for the next one.

## 4. Push the tag

Only once the tests from step 1 have passed on all three systems.

Tag the commit that merged the summary, rather than `main` as it is by then, so that nothing goes out that you haven't seen in the list. That goes for the website and the documentation too, which the release publishes as they were at the tag. If the tests called for a fix after the summary, tag the commit that merged the fix, once you've listed what else came with it, as in step 3:

```sh
git fetch origin
commit=$(gh pr view worktree-release-1.12.0 --repo floqix/floqix --json mergeCommit --jq .mergeCommit.oid)
git tag -a v1.12.0 -m v1.12.0 "$commit"
git push origin v1.12.0
```

That starts `.github/workflows/release.yml`, and from then on the tag stays as it is: never move or delete it unless the user says to.

## 5. See it come out

Watch the run in the background, `gh run watch <run> --repo floqix/floqix --exit-status`, with its ID from `gh run list --repo floqix/floqix --workflow release.yml --limit 1`. In 10 to 20 minutes, it publishes the container's image, makes the installers on all three systems, publishes the release with them, and starts `website.yml`, which takes a few more.

**If something fails,** the version has no release, though its image may be out already. When the fault isn't ours, such as GitHub, Azure or Apple not answering, re-run what failed: `gh run rerun <run> --repo floqix/floqix --failed`. When it is, fix it in a pull request. The tag doesn't have the fix, so ask the user whether to move it or to make the next version.

**Then check what people get:**

| What | What it should have |
| --- | --- |
| The release, `gh release view v1.12.0 --repo floqix/floqix --json name,body,assets` | The same files as the version before it, under the new number, and the summary at the top of its notes |
| The runs of `website.yml` that it started, `gh run list --repo floqix/floqix --workflow website.yml --limit 2` | Both passed: the one for what a host downloads, and the one for the pages |
| https://floqix.com/releases/ | The version first, with its summary |
| https://floqix.com/docs/ | Every page in `app/doc/pages/`, with what you changed |
| https://floqix.com/host-server.json | The version's number, which has the app offer each container and SSH host its update |

This asks for every page in the website's sitemap, which has those of the documentation, and says 200 before each one that's there:

```sh
for url in $(curl -s https://floqix.com/sitemap.xml | grep -o 'https://floqix.com/[^<]*'); do
  curl -s -o /dev/null -w "%{http_code} $url\n" "$url"
done
```

**Then point the README at pages that are new.** Where it still links to the Markdown of a page that's now on the website, as `git grep -n 'app/doc/pages' README.md` shows, link to the published page, in a pull request of its own. Do the same where it still links to the old URL of a page that has moved, as `app/doc/redirects.json` has them. Those links go on working, but through a redirect.

## 6. Tell the user

Give them the link to the release and the one to its notes on the website, then what they review now:

- The summary, word for word.
- What the documentation's check found: each pull request that called for something and what you did, how many called for nothing, and which was the last.
- What merged after that one, which is in the version, and which the next release checks.
- What failed on the way, and what you didn't check.

When a step didn't go as this says, correct it here, so that the next release goes by what worked.
