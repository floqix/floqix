# Sources

Where the terms in [SKILL.md](SKILL.md) come from. The pages were read in December 2026, and the words in quotes are theirs. When you add a term, add the page it's from here, with the words that settle it.

## Tasks

- **ID.** Linear's issues "are given a unique issue ID number" ([Create issues](https://linear.app/docs/creating-issues)), which its list shows as the property "ID" ([Display options](https://linear.app/docs/display-options)). In Azure Boards "the system assigns a unique ID" ([About work items](https://learn.microsoft.com/en-us/azure/devops/boards/work-items/about-work-items)). Plane's "ID" is "The project identifier and a number, such as WEB-142" ([Work item properties](https://docs.plane.so/work-items/work-item-properties)), and Notion has a "Unique ID" property ([Unique ID](https://www.notion.com/help/unique-id)). Jira alone has "work item keys", each a space key and "A sequential number" ([What is a work item?](https://support.atlassian.com/jira-software-cloud/docs/what-is-an-issue/)), which is where the app's "Key" came from. The user chose ID.
- **Draft.** Leave a new issue halfway in Linear, and "The next time you go to create an issue, the editor will re-open with the previous content draft" ([Create issues](https://linear.app/docs/creating-issues)). GitHub's "draft issues" are in a project's list already, "useful to quickly capture ideas" ([Adding items to your project](https://docs.github.com/en/issues/planning-and-tracking-with-projects/managing-items-in-your-project/adding-items-to-your-project)).
- **Status and priority.** Linear's priorities are "No priority, Low, Medium, High, or Urgent", and its statuses include Todo, In Progress and Done ([Issue properties](https://linear.app/docs/issue-property)). To GitHub, an issue without one has "No status", and a pull request linked to it moves it to "In progress" or "In review" ([About issue statuses](https://docs.github.com/en/issues/tracking-your-work-with-issues/learning-about-issues/about-issue-statuses)). The user asked for a status for none, and chose Blocked, User input and Review.
- **Group by, sort.** GitHub Projects has "Group by" and "Sort" ([Customizing the table layout](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/customizing-the-table-layout)).

## Hosts, SSH and containers

- **Host.** Docker publishes a port "on any address on the Docker host" ([Port publishing](https://docs.docker.com/engine/network/port-publishing/)). VS Code can "configure Docker on a local or remote host" ([Developing inside a container](https://code.visualstudio.com/docs/devcontainers/containers)).
- **SSH host, remote host.** "The Remote - SSH extension is used to connect to SSH hosts", with the commands "Connect to Host..." and "Add New SSH Host..." ([Remote development using SSH](https://code.visualstudio.com/docs/remote/ssh)). To JetBrains, "The remote host is a physical or virtual machine hosting the source code and running a backend IDE" ([Remote development overview](https://www.jetbrains.com/help/idea/remote-development-overview.html)). Claude Code's desktop app has a field "SSH host" ([SSH sessions](https://code.claude.com/docs/en/desktop-ssh)). Some also say remote machine or remote server. None of them says computer for a host.
- **Local machine.** VS Code: "No source code needs to be on your local machine" ([Remote development using SSH](https://code.visualstudio.com/docs/remote/ssh)). Zed: "your local machine that runs the Zed UI" ([Remote development](https://zed.dev/docs/remote-development)). JetBrains and OpenSSH's manual say it too. VS Code's Agents window and Codex label it "This computer" where you choose where a session runs. Here one term does for the label and for the sentences around it, so it's local machine in both.
- **Publish a port, recreate.** "Use the --publish or -p flag to make a port available outside the host" ([Port publishing](https://docs.docker.com/engine/network/port-publishing/)). Docker Compose has `--force-recreate` ([docker compose up](https://docs.docker.com/reference/cli/docker/compose/up/)).
- **Hostname, user.** ssh takes a destination of `[user@]hostname` ([ssh(1)](https://man.openbsd.org/ssh)). JetBrains' fields are "Host", "Username" and "Port" ([Remote development](https://www.jetbrains.com/help/idea/remote-development-a.html)), and PuTTY's "Host Name" box takes "the name, or the IP address, of the server" ([PuTTY's manual](https://the.earth.li/~sgtatham/putty/0.83/htmldoc/Chapter4.html)).
- **Host key, fingerprint.** "Each host has a host-specific key, used to identify the host" ([sshd(8)](https://man.openbsd.org/sshd)). "The first time you connect, SSH shows the fingerprint of the VM's host key and asks whether to continue" ([VS Code's SSH tutorial](https://code.visualstudio.com/docs/remote/ssh-tutorial)).
- **Authorized keys, log in.** `authorized_keys` "Lists the public keys that can be used for logging in as this user" ([ssh(1)](https://man.openbsd.org/ssh)).
- **Command.** Portainer: "copy the generated command and run the command on your Edge environment" ([Portainer's Edge agent](https://docs.portainer.io/admin/environments/add/docker/edge.md)). GitHub: "Open a shell on your self-hosted runner machine and run each shell command in the order shown" ([Adding self-hosted runners](https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/add-runners)). Tailscale and Coder say command too, and none says snippet.
- **Offline, expire.** GitHub shows a runner as Idle, Active or Offline ([Monitoring self-hosted runners](https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/monitor-and-troubleshoot)), and the token that adds one "expires after one hour" ([Adding self-hosted runners](https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/add-runners)).
- **Inbound rule.** AWS adds "inbound rules" to a security group ([Security groups](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html)).

## Claude Code

- **Session, turn, subagent, checkpoint, fork, context window, compaction, effort level, permission mode, skill, plugin, MCP server, connector.** All are in [Claude Code's glossary](https://code.claude.com/docs/en/glossary): a session is "A conversation tied to your current directory, with its own independent context window", a turn is "One complete response from Claude within a session", and a fork is "A copy of the conversation so far that takes on separate work".
- **New session, fork, steer, queue.** VS Code has "New Session" and "Fork Conversation" ([Chat sessions](https://code.visualstudio.com/docs/copilot/chat/chat-sessions)), and "Add to Queue", "Steer with Message" and "Stop and Send" ([Chat overview](https://code.visualstudio.com/docs/chat/chat-overview)). Zed queues and steers messages too ([Agent panel](https://zed.dev/docs/ai/agent-panel)), and opencode calls a conversation a session ([TUI](https://opencode.ai/docs/tui)). Codex says chat, and Zed thread.
- **Permission prompt, allow, deny.** "A permission prompt shows what Claude is about to do, followed by your options" ([Permissions](https://code.claude.com/docs/en/permissions)).
- **Rewind.** Claude Code's word for going back to a checkpoint ([Checkpointing](https://code.claude.com/docs/en/checkpointing)), where the user picked Roll back.
- **Usage limit, usage credits.** "Usage credits let you keep working past your plan's usage limit" ([Costs](https://code.claude.com/docs/en/costs)).
- **Unread.** VS Code's sessions have "progress and unread indicators" ([Chat sessions](https://code.visualstudio.com/docs/copilot/chat/chat-sessions)).

## Files and Git

- **Absolute path.** Node tells one from a relative path with `path.isAbsolute()` ([Path](https://nodejs.org/api/path.html)).
- **Hash.** "In Git's context, synonym for object name" ([Git's glossary](https://git-scm.com/docs/gitglossary)). GitHub calls a commit's an ID, or SHA.
- **Release, release notes.** GitHub's words ([About releases](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases)).

## Interface parts

- **Dialog.** "A dialog is a window overlaid on either the primary window or another dialog window" ([Dialog (modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)), while "A tooltip is a popup that displays information related to an element" ([ARIA's patterns](https://www.w3.org/WAI/ARIA/apg/patterns/)). Primer has Dialog and ConfirmationDialog ([Primer's components](https://primer.style/product/components/)), and shadcn/ui Dialog and Alert Dialog ([its components](https://ui.shadcn.com/docs/components)).
- **Banner.** "Banner is used to highlight important information" ([Primer's components](https://primer.style/product/components/)).
- **Resize handle, column header.** AG Grid resizes columns "by dragging the right edge of the column header", which it calls "dragging the resize handle" ([Column sizing](https://www.ag-grid.com/javascript-data-grid/column-sizing/)). TanStack Table decides "whether to render a resize handle" ([Column resizing](https://tanstack.com/table/latest/docs/framework/react/guide/column-resizing)), and shadcn/ui's panels have a `ResizableHandle` ([Resizable](https://ui.shadcn.com/docs/components/resizable)). WAI-ARIA's role `columnheader` is "A cell containing header information for a column" ([WAI-ARIA](https://www.w3.org/TR/wai-aria-1.2/#columnheader)), and Primer has a "sortable column header" ([DataTable](https://primer.style/product/components/data-table/)). VS Code says sash, WAI-ARIA window splitter, and Excel column heading.
- **Switch.** "A switch is an input widget that allows users to choose one of two values: on or off" ([ARIA's patterns](https://www.w3.org/WAI/ARIA/apg/patterns/)).

## Dictation

- **Dictation.** VS Code's "Built-in dictation" "converts your speech to text" ([Voice](https://code.visualstudio.com/docs/configure/accessibility/voice)), and Codex has "voice dictation" ([Voice](https://learn.chatgpt.com/codex/features/voice)).
- **Transcribe.** OpenAI's [Speech to text](https://developers.openai.com/api/docs/guides/speech-to-text) guide transcribes audio.

## Performance

- **Input delay, processing duration, presentation delay.** The three parts of an interaction ([Optimize INP](https://web.dev/articles/optimize-inp)).
- **Long animation frame.** "A long animation frame is when a rendering update is delayed beyond 50 milliseconds" ([Long animation frames](https://developer.chrome.com/docs/web-platform/long-animation-frames)). The Performance page measures them through that API.
- **Main and renderer process.** "you control two types of processes: main and renderer" ([Electron's process model](https://www.electronjs.org/docs/latest/tutorial/process-model)).

## Code and tests

- **Mock.** The usual word for what a test uses in place of the real thing, as in Node's own [mocking](https://nodejs.org/api/test.html#mocking), and the one this app's flags already have. Gerard Meszaros's names tell mocks, stubs and fakes apart ([Test Double](https://martinfowler.com/bliki/TestDouble.html)), which nothing here needs.
