# SettingsPage

The Settings page, which the sidebar's Settings row opens in the chat's place, as the Skills and Performance rows open theirs. Its tabs are listed down its left, with the open one beside them: Updates, which the Settings row opens it on (see `components/updates-tab/CLAUDE.md`); Usage, which the usage-limit indicator and banner open it on (see `components/usage-tab/CLAUDE.md`); Project access, which projects' sessions you've let read another's (see `components/project-access-tab/CLAUDE.md`); and In development, the features still being built (see `components/in-development-tab/CLAUDE.md`).

- The user picked this layout in a design review, over a dialog with its tabs down the left and a page with its tabs across the top.
- In a narrow window, the open tab goes under the list of tabs, where it has the page's whole width.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `in-development-tab.png`: Settings open on its In development tab.
- `narrowest.png`: Settings in the narrowest window, the open tab under the list of tabs.
- `project-access-tab.png`: Settings open on its Project access tab.
- `updates-tab.png`: Settings open on its Updates tab, with the tabs down the left.
- `usage-tab.png`: Settings open on its Usage tab.
