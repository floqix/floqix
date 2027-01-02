# docs

What people read on GitHub beyond the README, and the pictures that the README and the website show.

- `guide.md`: what each part of Floqix does and where it stops, for someone who uses it, for the parts that the documentation, in `app/doc/`, has no page for yet.
- `development.md`: how to run, test and build Floqix from source, and what's in each folder, for someone who changes it.
- `images/`: screenshots of the app, which the website's images are cut from. `images/readme/` has the README's pictures, and `pictures.html`, which draws them.
- `logo/`: the logo, with its notes in `logo/CLAUDE.md`.

## The guide

It's what's left of the manual, whose place the documentation in `app/doc/` takes page by page (see the `CLAUDE.md` there). It lists the pages there are at its top, then what's still here. Like them, it follows the code on `main`, which its first lines say can be ahead of the latest release.

- **Each fact is in one place, here or on a page,** as two manuals would soon disagree. So when a page takes a part over, take that part out of the guide in the same change, and add the page to the list at the top. First check that the page says all that the guide did, its limits above all. Once nothing is left here, take the guide out, and point what links to it to the documentation.
- **A change to what the app does changes the guide or the page with it,** whichever has that part (see "README and documentation" in the repository's `CLAUDE.md`). Read every sentence on the part you changed, and "Not built yet" too.
- **Each limit goes beside what it limits,** above all what can be lost, what's sent somewhere, and what Claude can reach.
- **How a thing works inside stays out,** unless someone who uses it has to know. It goes in the `CLAUDE.md` beside the code.
- **The documentation's search looks through it too.** It shows a section by its heading and one line of its text, so a heading should make sense without the one above it.
- **Other pages link to it,** the README and the documentation to some of its headings. Before you change a heading, search for its anchor, such as `guide.md#claude-and-your-other-sessions`. The documentation's tests fail on a link to a heading that's gone, but nothing checks the README's links, or the guide's own.

## The pictures

These are the README's and the website's. The documentation has its own, which a script takes (see "The pictures" in `app/doc/CLAUDE.md`).

Every picture of the app is a screenshot of it, in `images/`, and everything else is made from those. So when what the app shows changes, go through all of this, in order:

1. Take the screenshots again, as below.
2. Cut the website's images from them, as `site/images/SOURCES.md` says.
3. Capture the README's pictures and the card from `pictures.html`, which draws them from the website's cuts, with the website's styles and its field of light.
4. Copy the card to `site/social.png`.

Then look at each one where it's shown, beside its words: the README, the home page at a computer's width and a phone's, and the card. The alt texts, the hero's label and its status line say what the pictures show, so they may have to change too.

### Taking the screenshots

The app in them is the real one, and the work in it is staged: a mock claude prints what Claude says and does, on mock hosts. That costs nothing, comes out the same each time, and shows nothing of the user's. Never take one from the user's own sessions.

- **Start the app as the end-to-end tests do,** hidden and in folders of its own, from a script in your scratchpad that uses `AppFolders`, `App` and `Turn` from `e2e/lib/`. `AppFolders.sessions` writes the projects, hosts, sessions, tasks and chats that the app opens with, and each `Turn` is what the mock claude answers a message with.
- **Let the app do what it can do itself,** rather than write it into those files. Each host became Healthy through its Reconnect, each task under way was started with Start, and the fork was made with Fork.
- **Three projects of a made-up shop are in all of them:** `shop` on the local machine, `orders` in the container `docker-1`, and `search` on the SSH host `gpu-box`, with a limit of one concurrent session. Keep them, so that the pictures belong together, and keep their names out of the words beside the pictures (see "Who it's for, and what it says" in `site/CLAUDE.md`).
- **A mock host gives the same placeholder for every file** (see `ReadTextFileMockRequestHandler`), and the app compares an edit with the file it's for. So for the diff to show the lines around the change, have the mock give the file that the session edits, through a module loaded into the app's main process, as `e2e/lib/app/app-process/appEnvironment.ts` loads its own with `--require` in `NODE_OPTIONS`.
- **Set the window's size** with `Emulation.setDeviceMetricsOverride`, at a device scale factor of 2, so that text is sharp on high-density screens. It lasts only while the DevTools connection that set it is open, so keep one open throughout.

| File | Window | What it shows |
| --- | --- | --- |
| `session-waiting.png` | 1200 by 760 | The session in the container asks whether to edit a file. On the SSH host, one works and the next waits its turn. The local one has answered |
| `session-waiting-narrow.png` | 640 by 760 | The same moment, for the question on phones |
| `new-project.png` | 1200 by 760 | New project, with each place a project can run |
| `hosts.png`, `hosts-narrow.png` | 1200 by 760, 640 by 640 | The Hosts page, with all three Healthy |
| `tasks.png`, `tasks-narrow.png` | 1440 by 760, 760 by 760 | The Tasks page, with tasks at several statuses and one whose session waits its turn |
| `diff.png` | 1440 by 600 | The same question, with the whole diff beside the chat |
| `fork.png` | 835 by 640 | A session with its fork under it in the sidebar, and the pointer on Fork |
| `agent-map.png` | 1440 by 860 | The agent map of a session with four subagents |

- **Before you keep one, check that no path from this machine, and so the user's name, shows in it.** A subagent's prompt and tool calls, a skill's Folder, and a command's output can all show one. Frame the shot so they don't.
- **Hide only what's passing and covers the content,** such as the Jump to latest button, and keep the pointer off everything that isn't meant to show its hover. Leave the rest as the app draws it.

### Drawing the README's pictures

`pictures.html?picture=<name>` draws one. Serve the repository's root, as it takes its images, styles and field from other folders, and open it in headless Edge with reduced motion, which holds the field still, and a transparent background (`Emulation.setDefaultBackgroundColorOverride`), which leaves the corners clear. The field is drawn within 600 ms of the page loading. Then take a screenshot of the whole page:

| Name | Viewport | Scale | Saved as |
| --- | --- | --- | --- |
| `banner` | 1257 by 690 | 4/3 | `images/readme/banner.webp` |
| `banner-narrow` | 390 by 640 | 2.5 | `images/readme/banner-narrow.webp` |
| `place`, `hosts`, `tasks`, `diff`, `fork`, `agents` | 838 wide | 2 | `images/readme/<name>.webp` |
| The same, with `-narrow` after the name | 360 wide | 3 | `images/readme/<name>-narrow.webp` |
| `card` | 1280 by 640 | 1 | `logo/floqix-social.png` |

- A feature's picture is as tall as its screenshot needs, which the page writes in `data-height` on its root element once the image has loaded.
- The WebP files have a quality of 86. The card has to be a PNG, and is reduced to 256 colours with dithering, which takes it from 840 KB to 250.
- GitHub shows the README 838 pixels wide on a computer, in a light or a dark theme, so look at the pictures on both backgrounds. In `README.md`, each is a `<picture>` in a `<p>` of its own, with the narrow one for screens up to 640 pixels wide.
