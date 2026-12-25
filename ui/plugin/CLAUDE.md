# plugin

The app's own Claude Code plugin, which every chat's claude starts with, so every session has the skills in it, wherever it works, as Claude Code's own skills come with Claude Code. Each shows up as `floqix:<name>`, after the plugin's name in `.claude-plugin/plugin.json`.

- As the user asked, these skills come with the app, for everyone who installs it, rather than from your own skills folder or the + menu.
- The Skills page lists them as system skills, after yours, folded away under a line until you ask for them (see `src/components/skills-page/CLAUDE.md`).
- A skill is a folder in `skills/` with a `SKILL.md`, named as its folder is, as in any plugin.
- The installers carry this folder beside the app rather than in it, without this file, as claude, another program, can't read into the archive the app is packed in (`extraResources` in `electron-builder.ts`). `AppPlugin` (`src/lib/appPlugin.main.ts`) finds it in either place, and claude starts without it when it isn't there.
- `claude plugin validate plugin` checks the folder. Its warnings about a version, an author and an icon are for plugins published to Anthropic's plugin directory, which this isn't. A test starts claude with the plugin to check that it loads every skill in it (`appPlugin.main.test.ts`).

## harness

As the user asked, it's short, and a default rather than a rule: it says what Floqix does with Claude's work and the standard way to use that, and that what you prefer comes first, whether you say so in the chat or in instructions such as a `CLAUDE.md` (see "What the app tells Claude" in the app's `CLAUDE.md`). It leaves out what the description of the app's tool already says, such as what goes in a preview's file, as Claude always has that. The skill's own description names commits, pull requests and pages, for Claude to read it when it makes one, but the tool's says enough that Claude often reports them without it.

As the user asked, it tells Claude that it runs inside a harness, Floqix, which tells you when Claude needs you, with nothing for Claude to do, but not while a command or subagent Claude started in the background is still running (see "Notifications when Claude is done" in `src/components/sidebar/CLAUDE.md`). So when Claude wants your attention, it first makes sure none of those is still running. The skill has it stop what it no longer needs and wait for the rest, and leave running what you asked it to keep running, such as a dev server, as what you asked comes first. When something has to keep running until you answer, such as a sign-in that ends only once you approve it, it has Claude ask you with a question (see `QuestionStep`), which the app tells you of whatever is running. As the user asked, the instructions of the app's MCP server say the same in short, as a session on a host starts without this skill: Claude there ended its turn on a GitHub sign-in that waited for you, and the session kept its spinner.

As the user asked, it also has Claude report each commit it makes and each pull request it opens, right after it makes them, with the tool the app gives it for that, so the chat's side panel lists them (see "What Claude made: artifacts" in `src/components/claude-input/CLAUDE.md`).

As the user asked, the standard way for Claude to show you a page it made, such as a mockup of a design, is to write it as an HTML file and report it as a preview, which you open from the side panel, rather than to open a browser or a window itself, which with several sessions at once left you to tell whose window was whose. A project's own way of showing its UI still comes first: this repository's design reviews are previews too, as its own notes say (see `src/pages/CLAUDE.md`).

As the user asked, it also has Claude keep each such page where you can still open it when all else is done, in the project's `.artifacts/` folder, under a name that says what it shows (see "What Claude made: artifacts" in `src/components/claude-input/CLAUDE.md`). The tool says so too, with what to do in a worktree, as a session on a host has only that.
