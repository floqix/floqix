# Where the site's images come from

Every image here is cut from the app's own screenshots in `docs/images/` (2400 by 1520 pixels each). Each image's origin is also recorded in the `.json` file beside it, which `impeccable embed-prompt --read <file>` prints.

| File | Cut from | Box (x, y, width, height) | Scale |
| --- | --- | --- | --- |
| `app-asking.webp` | `permission-prompt.png`, with two pieces placed on it (below) | 0, 0, 2400, 1520 | 2/3 |
| `sidebar.webp` | `main-window.png` | 0, 84, 476, 500 | 1 |
| `steps.webp` | `permission-prompt.png` | 650, 552, 1560, 448 | 1 |
| `steps-narrow.webp` | `permission-prompt.png` | 650, 552, 720, 448 | 1 |
| `question.webp` | `permission-prompt.png` | 664, 1032, 1538, 450 | 1 |
| `question-narrow.webp` | `permission-prompt.png` | 664, 1032, 736, 326 | 1 |
| `question-narrow-actions.webp` | `permission-prompt.png` | 1744, 1386, 440, 72 | 1 |
| `edit.webp` | `main-window.png` | 652, 262, 1550, 572 | 1 |
| `edit-narrow.webp` | `main-window.png` | 652, 262, 720, 572 | 1 |
| `rollback.webp` | `roll-back.png` | 781, 482, 838, 555 | 1 |
| `agent-map.webp` | `agent-map.png` | 640, 537, 1120, 446 | 1 |
| `agent-map-narrow.webp` | `agent-map.png` | 1180, 700, 520, 270 | 1 |

`app-asking.webp` is the one composite: the whole `permission-prompt.png` window, with the session list from `main-window.png` (box 0, 84, 476, 500) placed where it sits in its own screenshot, and the waiting icon from `permission-prompt.png` (box 56, 322, 40, 44) placed on that session's row at 56, 386. It shows a moment the app does reach, a session waiting on its question beside three others, made from two screenshots taken at different times. A screenshot taken at one such moment would replace it.

The `-narrow` files are tighter cuts that `index.html` serves to screens 900 pixels wide or less, so the app's text stays readable there. On those screens the question is shown as two cuts, one above the other: the question with the six lines of its diff that the prompt has room for, then Deny and Allow once, with a dashed line between them where the diff's scrollbar and Open diff are left out. When the screenshots in `docs/images/` are taken again, cut these again from the same boxes, and check the boxes still frame the same parts.
