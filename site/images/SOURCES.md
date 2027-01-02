# Where the site's images come from

Every image here is cut from one of the app's own screenshots in `docs/images/`, and shows a moment the app was really in: nothing is pasted together or drawn over. `docs/CLAUDE.md` says how those are taken. Each image's origin is also in the `.json` file beside it, which `impeccable embed-prompt --read <file>` prints.

| File | Cut from | Box (x, y, width, height) | Scale | On the page |
| --- | --- | --- | --- | --- |
| `app-asking.webp` | `session-waiting.png` | 0, 0, 2400, 1520 | 2/3 | The hero |
| `new-project.webp` | `new-project.png` | 640, 359, 1120, 802 | 1 | Choose where Claude works |
| `new-project-narrow.webp` | `new-project.png` | 656, 514, 604, 534 | 1 | |
| `hosts.webp` | `hosts.png` | 640, 112, 1584, 558 | 1 | Set up a host with one command |
| `hosts-narrow.webp` | `hosts-narrow.png` | 408, 112, 792, 562 | 1 | |
| `tasks.webp` | `tasks.png` | 880, 112, 1584, 940 | 1 | Hand over a list of tasks |
| `tasks-narrow.webp` | `tasks-narrow.png` | 560, 414, 632, 648 | 1 | |
| `changes.webp` | `diff.png` | 1362, 88, 1502, 664 | 1 | Read the diff, then allow it |
| `question-narrow.webp` | `session-waiting-narrow.png` | 420, 948, 768, 544 | 1 | |
| `fork.webp` | `fork.png` | 0, 0, 1670, 1280 | 1 | Fork a reply into its own worktree |
| `fork-narrow.webp` | `fork.png` | 0, 164, 480, 292 | 1 | |
| `agent-map.webp` | `agent-map.png` | 880, 517, 1120, 686 | 1 | Follow Claude's subagents |
| `agent-map-narrow.webp` | `agent-map.png` | 1414, 676, 520, 506 | 1 | |

The `-narrow` files are what `index.html` serves to screens 900 pixels wide or less, so that the app's text stays readable there: tighter cuts, or cuts from a screenshot of a narrower window, where the app has room for less. `question-narrow.webp` shows another part of the app than `changes.webp` does, the question itself with its buttons, as the whole diff doesn't fit a phone.

On the page, each is drawn at 0.46 of its own pixels, which `--width` and, for a narrow one, `--narrow-width` set on its figure in `index.html`: the image's width times 0.46. So a cut that changes width changes its `--width` too.

When the screenshots in `docs/images/` are taken again, cut these again from the same boxes, and look at each one: a box that still fits by its numbers can cut a row in two once the app's layout has changed.
