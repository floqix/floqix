# Install Floqix

Download Floqix for Windows, macOS, or Linux, then start your first Claude Code session in a folder on your local machine.

## What you need

- [x] **Supported system.** Windows 10 or later on x64, macOS 13 or later, or Linux on x86-64.
- [x] **Claude Code.** Install it with [its own installer](https://code.claude.com/docs/en/setup), then run `claude` in a terminal and sign in.
- [x] **Claude plan or API key.** Floqix uses the one that Claude Code is set up with.

In a container or on an SSH host, Floqix installs Claude Code for you. Git is optional: Floqix uses it to give a fork its own worktree and to read the commits that Claude reports.

## Download and install

Get the [latest release](https://github.com/floqix/floqix/releases/latest) from GitHub. Which of its files you need depends on your system:

| System | File that ends in | What to do with it |
| --- | --- | --- |
| **Windows** | `win-x64.exe` | Open it. |
| **Mac with Apple silicon** | `mac-arm64.dmg` | Open it, drag Floqix to Applications, and start it from there. Anywhere else, it can't update itself. |
| **Mac with an Intel processor** | `mac-x64.dmg` | The same as with Apple silicon. |
| **Debian or Ubuntu** | `amd64.deb` | Open it, or run `sudo apt install ./` followed by the file's name. |
| **Another Linux distribution** | `.AppImage` | Make it executable with `chmod +x`, then start it. It needs `libfuse2`. |

Floqix is in early development and tested most on Windows, where it's built and tried by hand. On macOS and Linux, only its automated tests use it so far.

## Start your first session

A project is a folder that Claude works in. Create one for a folder that you already have, such as a repository.

1. ### Create a project

   Click **+** beside **Projects** in the sidebar, then click **Local machine**.

   ![The New project dialog, with Local machine and Add a container or host.](../images/new-project-local.webp)

2. ### Choose its folder

   Enter a name, click **Browse…** to choose the folder, then click **Create project**.

   ![The New project dialog, with a name and a folder filled in, and the button Create project.](../images/new-project-folder.webp)

3. ### Start a session

   The project's own page opens. Click **New session** there.

   ![The top of the project's own page, with its name, its folder, and the button New session.](../images/new-session.webp)

4. ### Send Claude a message

   Type what you want done and press Enter.

   ![A new session in the project, with a message in the text box.](../images/first-message.webp)

5. ### Allow or deny what Claude asks

   Claude asks before it edits a file or runs a command that does more than read. Click **Allow once** or open the menu beside it for more, such as all edits in this session. **Deny** stops Claude, so that you can say what you'd rather have.

   ![A permission prompt. It asks whether to make an edit and shows the diff, with the buttons Open diff, Deny, and Allow once.](../images/permission-prompt.webp)

> [!NOTE]
> A project's page has a switch for each of your skills, MCP servers, and plugins. They're all on at first, so Floqix copies them into the project's `.floqix` folder, with the tokens of your MCP servers. The guide says [what Floqix copies](../../../docs/guide.md#copies-in-each-project).

Claude can also work in a container or on a server. See [Containers and SSH hosts](containers-and-ssh-hosts.md).

## What Floqix uses on your local machine

- **Your Claude Code,** with your settings, `CLAUDE.md` files, hooks, skills, and MCP servers, as in a terminal. Floqix neither installs it nor signs it in.
- **Your account,** the one that Claude Code is set up with. Floqix needs no account and has no setting for Claude's.
- **What Floqix adds to each session:** an MCP server, a few lines of instructions, and the skills `harness` and `task`. With them, Claude reports what it made, works with your tasks, and can [read your other sessions](../../../docs/guide.md#claude-and-your-other-sessions).

## If Claude doesn't answer

### Could not find the claude command

Install Claude Code with [its own installer](https://code.claude.com/docs/en/setup), then close Floqix and open it again, as it looks for Claude Code only when it starts. It looks in `~/.local/bin`, then in your `PATH`. On Windows, it can't find one that was installed with npm.

### Not logged in

Run `claude` in a terminal and sign in there, then send your message again.

## Update or uninstall Floqix

A banner says when there's a new version. Click **Update** to download it, then restart Floqix to install it. Your projects and sessions stay. You can also [go back to an earlier version](settings.md#updates).

Uninstall Floqix as you would any other app. That leaves your projects, tasks, and chats, the `.floqix` folder in each project, and your containers and SSH hosts. The guide says [where Floqix keeps its files](../../../docs/guide.md#what-floqix-stores-and-sends).
