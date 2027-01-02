# PermissionButtons

Deny and Allow once, with the menu of more ways to allow, under what Claude asks you to allow: on the permission prompt, and in the side panel's Changes tab where that covers the prompt. What the user picked for them is noted with the prompt, in `src/components/claude-input/components/text-box/components/permission-prompt/CLAUDE.md`.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `allow-once-pressed.png`: Allow once, darker while you press it, and the line between it and the chevron as it was (`e2e/screenshots/button-presses-allow-win32.png`).
- `in-panel.png`: in the Changes tab, where Escape gives the chat back instead (`e2e/screenshots/changes-narrow-win32.png`).
- `in-prompt.png`: on the permission prompt, where Escape denies too, so Deny shows its key (`e2e/screenshots/changes-prompt-win32.png`).
- `menu-open.png`: the menu of more ways to allow, open (`e2e/screenshots/permissions-more-win32.png`).
- `one-way-to-allow.png`: a request that has no more ways to allow it, so no menu (`e2e/screenshots/permissions-access-win32.png`).
