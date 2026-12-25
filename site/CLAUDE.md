# site

The Floqix website: one home page in plain HTML, CSS and JavaScript, with no build step and no dependencies, published at https://floqix.com/ (see "Publishing"). Open `index.html` in a browser to see it, or serve the folder with any static server. Its design, the Shader portal world in the Indigo dusk colours, is recorded in `DESIGN.md` at the repository root, and the decision behind it in `.impeccable/surfaces/site-index-html.md`.

## Before you change anything here

Study the app first, so you understand its features as they are today, not as the page or your memory has them. As the user asked:

- Read the repository's `README.md`, its features above all, and `ui/CLAUDE.md` with the notes beside the parts of the app the change is about.
- Read the pull requests merged since the page last changed (`gh pr list --repo floqix/floqix --state merged`). The README can lag behind them: it still said installers and a session's skills weren't built after both were.
- Where these disagree, the code decides. If you still aren't sure what a feature does, run the app (the `run-floqix` skill) and look.

The page may say only what the app does. A feature that isn't built, or is in progress, is said to be so.

## Who it's for, and what it says

The visitor is a developer who works with agents, most likely already running Claude Code, looking for a tool that fits how they work. The page gives them insight into the app without noise: what each feature does and why it matters when several agents run at once, in plain words.

- Describe the app, never the sample project in its screenshots. No session names, file names, code or other text from the screenshots' project, such as "pantry", "recipes" or "parse fractions", goes in the page's own words: not in its copy, its labels, its alt text, or its captions. Say what a screenshot shows in general terms, such as "a session waiting on an edit, with the diff".
- Every sentence tells the visitor something about the app. No filler, no story for its own sake, no claims the app can't back.

## Files

- `index.html`: the page. The hero; "How it works", six features in the order you meet them, down a spine of light; "And more"; three facts about how Floqix runs; the downloads; the questions; and the footer.
- `styles.css`: all the styles, with the colours and type as custom properties at the top.
- `field.js`: the field of light, drawn with WebGL: the hero's, a still frame where each ribbon is a session, laid out in units of the app window so the field follows the window at every width, and the spine down "How it works", which moves. Without WebGL the page keeps its CSS; with reduced motion the spine holds still too.
- `page.js`: the download button for the visitor's operating system, and the links to the latest release.
- `images/`: crops of the app's real screenshots. `images/SOURCES.md` lists where each comes from.
- `host.sh`: not part of the page, but the script that the app's Add a host has the user run on a Linux host (see "The script for Add a host").
- `favicon.svg`, `favicon.ico`, `apple-touch-icon.png` and `social.png`: the logo's files for the page, copies of those in `docs/logo/` (see the `CLAUDE.md` there), whose mark `index.html`'s header and footer also draw inline. The page names `social.png`, the card a shared link shows, by its absolute URL, https://floqix.com/social.png, as link previews need one: it's the one URL of the site's own that isn't relative, so change it if the domain changes.

## The hero

As the user asked, the hero holds one moment and nothing in it moves: a session waiting for you. The window shows that session asking whether to make an edit (`images/app-asking.webp`), `field.js` draws the field as one still frame with that session's ribbon in gold, a ring marks where the ribbon crests under the window, and the status line counts the four sessions at that moment. If the screenshot changes, keep the label, the ring and the status line true to it.

## GitHub's mark

The "Source on GitHub" button carries GitHub's mark, as the user decided on 19 December 2026: the path of `mark-github-16.svg` from Primer's Octicons (https://github.com/primer/octicons), unchanged. Octicons' MIT license doesn't cover GitHub's logos. They're GitHub's trademarks, and Octicons' README points to GitHub's logo guidelines for them (https://brand.github.com/foundations/logo). Those allow the mark as a button that links to your project on GitHub, and ask that it:

- stays as GitHub drew it, with no change to its shape and no effects;
- is white or black, so here it's white, though the button's words are gold;
- never suggests that GitHub endorses Floqix, and is less prominent than Floqix's own name.

Their legal section also asks for GitHub's written permission for any use of its logos, without saying how that fits the uses they list as allowed. So use the mark only on links to the repository, and read the guidelines again before using it anywhere new. It needs no entry in `THIRD_PARTY_NOTICES.md`, which holds the notices licenses require: the guidelines ask for none.

## The script for Add a host

New project's Add a host shows a command to run on the Linux host being added, which downloads `host.sh` from https://floqix.com/host.sh and runs it as root (see `AccessCommand` in the app's `add-linux-host-step/lib/accessCommand.ts`). It authorizes the app on the host, and the app does the rest over SSH (see "On a Linux host" in `host/CLAUDE.md`). It's here for the command to be short, as the user found one with the whole script in it "very long" and "error prone", and asked for a more standard way.

- It authorizes the app on the host's own SSH server, which is to be replaced, as the user asked for SSH hosts to work as containers do, with an SSH server of Floqix's own (see "One model for containers and SSH hosts" in `host/CLAUDE.md`). Don't build more on it.
- As the user asked, it sets up the credentials, so that the app asks for no username: it creates a system user, `floqix`, which the app logs in as on every host, with its own SSH key. Each command the app sends runs as the user who ran the script, whom sudo names, and who isn't root unless root ran it. That's why it needs sudo: a key in that user's own `authorized_keys` would need none, but the app would have to be told who they are. sudo's rule that lets the app do so has their username rather than their user ID, as the ID of an account that's gone can be someone else's next, unless the username has a character that sudo's rules would read as something else, such as an `@`.
- As the user agreed, the app's key can run commands there. It gets no terminal and no forwarding (`restrict`), and the `floqix` user has no password.
- **A merge that changes it publishes it**, to be run as root by whoever adds a host next, in every version of the app. So check it on a host for real before it merges, as `host/CLAUDE.md` says, and put nothing in it that the setup could do later, as the user. GitHub Pages may serve the old one for ten minutes more.
- Every version of the app gets the newest script, so it has to keep taking the command that any released app shows: the pairing code on its stdin, and the app's public key as `$1`. It also has to leave what they rely on: the pairing code in `~/.floqix/pairing`, the user `floqix`, and a key that runs the command the app sends, in the user's home folder, or with none, `.floqix/bin/floqix connect`.
- It installs nothing, so a host without an SSH server is told how to get one: that opens the host to the network, which is for the user to decide. Whatever stops it, it says what to do next, as Add a host can only wait. That includes the SSH server's own configuration: the script names the setting that keeps the `floqix` user from logging in, such as `AllowUsers`, as the app can tell only that the host refused its key.
- The commands at its top undo it. They end the apps' connections first, as `userdel` leaves a user who's logged in.
- It's POSIX sh, as the command runs it with `sh`, and all of it is in functions that its last line calls, so a truncated download runs nothing.

## Downloads

The page follows each new release with nothing to change here, as the user asked. `page.js` asks the GitHub API for the latest release as the page loads, replaces each download link with the file whose name ends the same way (`ENDINGS` in `page.js`), and fills in the version, the date and the release-notes link. If the release workflow changes how it names the installers, update `ENDINGS`.

So nothing in `index.html` names a version. Its download links go to the latest release's page (`releases/latest`), where the visitor picks the file, and its version reads "Latest release" with no date, until `page.js` fills them in. That's what a visitor sees without JavaScript, or when GitHub's API rate-limits the page, as it does after 60 requests in an hour from one IP address.

## Publishing

As the user decided on 19 December 2026, GitHub Pages publishes the site at https://floqix.com/, the user's own domain. `.github/workflows/website.yml` deploys `site/` each time a merge to `main` changes it, without the notes (`*.md`) or the images' `.json` files. So merging is publishing: check a change as "Checking a change" says before it merges. Pages can be turned off under the repository's Settings, Pages.

- The domain is set in those settings, with HTTPS enforced, and not by a `CNAME` file, as the workflow deploys an artifact rather than a branch. GitHub's own URL for the site, https://floqix.github.io/floqix/, and www.floqix.com redirect to it.
- Its DNS is at GoDaddy, which the user manages: four A records for the domain itself, to GitHub Pages' addresses (185.199.108.153 to 185.199.111.153), and `www` as a CNAME to `floqix.github.io`.
- The page's links are relative, so it works at the domain's root and from GitHub's sub-folder alike. Keep them relative.
- As the user asked on 19 December 2026, the README links the site under its title, and the repository's Website field on GitHub, in its About box, points to it too, so search engines can find the site through GitHub. If the URL changes, change both.

## Keeping it true

The page makes no claim the app can't back: no invented users, quotes or numbers, and it says what isn't built yet and that the Mac installers aren't signed. It says Floqix is in early development, as the README does: under the hero's download button, in the release metadata, beside the downloads, in the macOS and Linux notes and in the first question (see "Early development" in the repository's `CLAUDE.md`). The Windows installer is signed from v1.2.0 on (see "Installers" in `ui/CLAUDE.md`), so it has no such note. When a feature ships, or a "not yet" in the questions becomes true, update the page with it. The screens are the app's own, so retake them as `docs/CLAUDE.md` says when the app changes how they look.

## Checking a change

Screenshot it with headless Edge, at 320, 390, 768 and 900px wide as well as on a desktop: the layout can hold at a breakpoint and break between two, as the hero's status line ran over its label from 700 to 900px. Two things to know:

- Headless Edge won't make a window narrower than about 500 pixels, so a 390-pixel screenshot of the page lays it out too wide. To see a phone width, put the page in an `<iframe>` of that width and screenshot the frame.
- `field.js` keeps WebGL's drawing buffer (`preserveDrawingBuffer`), because without it headless screenshots catch the field blank between frames. Add `--run-all-compositor-stages-before-draw` too, or a capture can catch the canvas before it's drawn.
