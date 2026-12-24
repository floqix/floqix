# plugin

The app's own Claude Code plugin, which every chat's claude starts with, so every session has the skills in it, wherever it works, as Claude Code's own skills come with Claude Code. Each shows up as `floqix:<name>`, after the plugin's name in `.claude-plugin/plugin.json`.

- As the user asked, these skills come with the app, for everyone who installs it, rather than from your own skills folder or the + menu.
- The Skills page lists them as system skills, after yours, folded away under a line until you ask for them (see `src/components/skills-page/CLAUDE.md`).
- A skill is a folder in `skills/` with a `SKILL.md`, named as its folder is, as in any plugin.
- The installers carry this folder beside the app rather than in it, without this file, as claude, another program, can't read into the archive the app is packed in (`extraResources` in `electron-builder.ts`). `AppPlugin` (`src/lib/appPlugin.main.ts`) finds it in either place, and claude starts without it when it isn't there.
- `claude plugin validate plugin` checks the folder. Its warnings about a version, an author and an icon are for plugins published to Anthropic's plugin directory, which this isn't. A test starts claude with the plugin to check that it loads every skill in it (`appPlugin.main.test.ts`).

## harness

As the user asked, it tells Claude that it runs inside a harness, Floqix, which tells you when Claude needs you, with nothing for Claude to do, but not while a command or subagent Claude started in the background is still running (see "Notifications when Claude is done" in `src/components/sidebar/CLAUDE.md`). So when Claude wants your attention, it first makes sure none of those is still running. The skill has it stop what it no longer needs and wait for the rest, and leave running what you asked it to keep running, such as a dev server, as what you asked comes first.

As the user asked, it also has Claude report each commit it makes and each pull request it opens, right after it makes them, with the tool the app gives it for that, so the chat's side panel lists them (see "What Claude made: artifacts" in `src/components/claude-input/CLAUDE.md`). Its description names commits and pull requests, so Claude reads the skill when it makes one.

As the user asked, it has Claude show you a page it made, such as a mockup of a design, by writing it as an HTML file and reporting it as a preview, which you open from the side panel, rather than by opening a browser or a window itself, which with several sessions at once left you to tell whose window was whose. Its description names showing a page, a mockup or a design, so Claude reads the skill before it shows you one. A project's own way of showing its UI still comes first: this repository's design reviews are previews too, as its own notes say (see `src/pages/CLAUDE.md`).
