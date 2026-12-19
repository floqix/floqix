# Where the site's images come from

Every image here is cut from the app's own screenshots in `docs/images/` (2400 by 1520 pixels each). Each image's origin is also recorded in the `.json` file beside it, which `impeccable embed-prompt --read <file>` prints.

| File | Cut from | Box (x, y, width, height) | Scale |
| --- | --- | --- | --- |
| `app-done.webp` | `main-window.png` | 0, 0, 2400, 1520 | 2/3 |
| `app-asking.webp` | `permission-prompt.png`, with two pieces placed on it (below) | 0, 0, 2400, 1520 | 2/3 |
| `sidebar.webp` | `main-window.png` | 0, 84, 476, 500 | 1 |
| `steps.webp` | `permission-prompt.png` | 650, 556, 1560, 448 | 1 |
| `steps-narrow.webp` | `permission-prompt.png` | 650, 556, 720, 448 | 1 |
| `question.webp` | `permission-prompt.png` | 664, 1036, 1538, 446 | 1 |
| `question-narrow.webp` | `permission-prompt.png` | 664, 1036, 696, 210 | 1 |
| `question-narrow-actions.webp` | `permission-prompt.png` | 1744, 1386, 440, 72 | 1 |
| `edit.webp` | `main-window.png` | 652, 262, 1550, 572 | 1 |
| `edit-narrow.webp` | `main-window.png` | 652, 262, 720, 572 | 1 |
| `rollback.webp` | `roll-back.png` | 781, 482, 838, 555 | 1 |
| `agent-map.webp` | `agent-map.png` | 640, 537, 1120, 446 | 1 |
| `agent-map-narrow.webp` | `agent-map.png` | 1180, 700, 520, 270 | 1 |

`app-asking.webp` is the one composite: the whole `permission-prompt.png` window, with the session list from `main-window.png` (box 0, 84, 476, 500) placed where it sits in its own screenshot, and the waiting icon from `permission-prompt.png` (box 56, 322, 40, 44) placed on the Parse fractions row at 56, 386. It shows a moment the app does reach, a session waiting on its question while the others run, made from two screenshots taken at different times. A pair of screenshots taken at one moment, one waiting on the question and one after Allow once, would replace `app-asking.webp` and `app-done.webp`.

The `-narrow` files are tighter cuts that `index.html` serves to screens 900 pixels wide or less, so the app's text stays readable there. On those screens the question is shown as two cuts, one above the other: the question with the first three lines of its diff, then its button row, with a dashed line between them where the rest of the diff is left out. When the screenshots in `docs/images/` are taken again, cut these again from the same boxes, and check the boxes still frame the same parts.
