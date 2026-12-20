# plugin

The app's own Claude Code plugin, which every chat's claude starts with, so every session has the skills in it, wherever it works, as Claude Code's own skills come with Claude Code. Each shows up as `floqix:<name>`, after the plugin's name in `.claude-plugin/plugin.json`.

- As the user asked, these skills come with the app, for everyone who installs it, rather than from your own skills folder or the + menu.
- A skill is a folder in `skills/` with a `SKILL.md`, named as its folder is, as in any plugin. `placeholder` holds the place of the first until the user writes it, and its description tells Claude not to use it.
- The installers carry this folder beside the app rather than in it, without this file, as claude, another program, can't read into the archive the app is packed in (`extraResources` in `electron-builder.ts`). `AppPlugin` (`src/components/claude-input/lib/appPlugin.main.ts`) finds it in either place, and claude starts without it when it isn't there.
- `claude plugin validate plugin` checks the folder. Its warnings about a version, an author and an icon are for plugins published to Anthropic's plugin directory, which this isn't. A test starts claude with the plugin to check that it loads every skill in it (`appPlugin.main.test.ts`).
