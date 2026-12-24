# Sources

Where the terms in [SKILL.md](SKILL.md) come from. The pages were read in December 2026, and the words in quotes are theirs. When you add a term, add the page it's from here, with the words that settle it.

## Tasks

- **ID.** Linear's issues "are given a unique issue ID number" ([Create issues](https://linear.app/docs/creating-issues)), which its list shows as the property "ID" ([Display options](https://linear.app/docs/display-options)). In Azure Boards "the system assigns a unique ID" ([About work items](https://learn.microsoft.com/en-us/azure/devops/boards/work-items/about-work-items)). Plane's "ID" is "The project identifier and a number, such as WEB-142" ([Work item properties](https://docs.plane.so/work-items/work-item-properties)), and Notion has a "Unique ID" property ([Unique ID](https://www.notion.com/help/unique-id)). Jira alone has "work item keys", each a space key and "A sequential number" ([What is a work item?](https://support.atlassian.com/jira-software-cloud/docs/what-is-an-issue/)), which is where the app's "Key" came from. The user chose ID.
- **Status and priority.** Linear's priorities are "No priority, Low, Medium, High, or Urgent", and its statuses include Todo, In Progress and Done ([Issue properties](https://linear.app/docs/issue-property)).
- **Group by, sort.** GitHub Projects has "Group by" and "Sort" ([Customizing the table layout](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/customizing-the-table-layout)).

## Hosts, SSH and containers

- **Host.** Docker publishes a port "on any address on the Docker host" ([Port publishing](https://docs.docker.com/engine/network/port-publishing/)). VS Code can "configure Docker on a local or remote host" ([Developing inside a container](https://code.visualstudio.com/docs/devcontainers/containers)).
- **SSH host, remote host.** "The Remote - SSH extension is used to connect to SSH hosts", with the commands "Connect to Host..." and "Add New SSH Host..." ([Remote development using SSH](https://code.visualstudio.com/docs/remote/ssh)). To JetBrains, "The remote host is a physical or virtual machine hosting the source code and running a backend IDE" ([Remote development overview](https://www.jetbrains.com/help/idea/remote-development-overview.html)). Claude Code's desktop app has a field "SSH host" ([SSH sessions](https://code.claude.com/docs/en/desktop-ssh)). Some also say remote machine or remote server. None of them says computer for a host.
- **Local machine.** VS Code: "No source code needs to be on your local machine" ([Remote development using SSH](https://code.visualstudio.com/docs/remote/ssh)). Zed: "your local machine that runs the Zed UI" ([Remote development](https://zed.dev/docs/remote-development)). JetBrains and OpenSSH's manual say it too. VS Code's Agents window and Codex label it "This computer" where you choose where a session runs. Here one term does for the label and for the sentences around it, so it's local machine in both.
- **Device.** Google lists "computers, phones, and other devices where you are or were signed in to your Google Account recently" ([See devices with account access](https://support.google.com/accounts/answer/3067630)).
- **Publish a port, recreate.** "Use the --publish or -p flag to make a port available outside the host" ([Port publishing](https://docs.docker.com/engine/network/port-publishing/)). Docker Compose has `--force-recreate` ([docker compose up](https://docs.docker.com/reference/cli/docker/compose/up/)).
- **Build an image, Docker CLI, Docker daemon.** "Build an image from a Dockerfile" ([docker image build](https://docs.docker.com/reference/cli/docker/image/build/)), `docker` is "The base command for the Docker CLI" ([docker](https://docs.docker.com/reference/cli/docker/)), and "The Docker daemon binds to a Unix socket" ([Linux post-installation steps](https://docs.docker.com/engine/install/linux-postinstall/)).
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
- **Checkpoint, restore, rewind.** "A checkpoint is a restore point for the files Claude edits", and Claude Code's rewind menu has "Restore code and conversation" ([Checkpointing](https://code.claude.com/docs/en/checkpointing)). Where it says rewind, the user picked Roll back.
- **Description, supporting files.** A skill's `description` is "What the skill does and when to use it", and the files beside its `SKILL.md` are its supporting files: "Reference supporting files from `SKILL.md` so Claude knows what each file contains" ([Skills](https://code.claude.com/docs/en/skills)).
- **Usage limit, usage credits.** "Usage credits let you keep working past your plan's usage limit" ([Costs](https://code.claude.com/docs/en/costs)).
- **Unread.** VS Code's sessions have "progress and unread indicators" ([Chat sessions](https://code.visualstudio.com/docs/copilot/chat/chat-sessions)).

## Files and Git

- **Absolute path.** Node tells one from a relative path with `path.isAbsolute()` ([Path](https://nodejs.org/api/path.html)).
- **Corrupted.** SQLite's `SQLITE_CORRUPT` "indicates that the database file has been corrupted" ([Result codes](https://www.sqlite.org/rescode.html)).
- **Hash.** "In Git's context, synonym for object name" ([Git's glossary](https://git-scm.com/docs/gitglossary)). GitHub calls a commit's an ID, or SHA.
- **Abbreviated hash.** To Git, `%H` is the "commit hash" and `%h` the "abbreviated commit hash" ([Pretty formats](https://git-scm.com/docs/pretty-formats)).
- **Remote-tracking branch, contains.** "A ref that is used to follow changes from another repository" ([Git's glossary](https://git-scm.com/docs/gitglossary)), and `git branch --contains` lists "branches which contain <commit>" ([git-branch](https://git-scm.com/docs/git-branch)).
- **Release, release notes.** GitHub's words ([About releases](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases)).
- **Latest release.** GitHub gives one release its "latest release label" ([Managing releases](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository)).
- **Major, minor, patch.** "Given a version number MAJOR.MINOR.PATCH, increment the:" ([Semantic Versioning](https://semver.org/)), as Docker's own action tags an image with its major, minor and patch versions ([docker/metadata-action](https://github.com/docker/metadata-action)).
- **Runner, run attempt, re-run.** "Runners are the machines that execute jobs in a GitHub Actions workflow" ([GitHub-hosted runners](https://docs.github.com/en/actions/concepts/runners/github-hosted-runners)), and "A workflow run can be re-run a maximum of 50 times", each time a "run attempt" ([Re-running workflows and jobs](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs)).

## Interface parts

- **Dialog.** "A dialog is a window overlaid on either the primary window or another dialog window" ([Dialog (modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)), while "A tooltip is a popup that displays information related to an element" ([ARIA's patterns](https://www.w3.org/WAI/ARIA/apg/patterns/)). Primer has Dialog and ConfirmationDialog ([Primer's components](https://primer.style/product/components/)), and shadcn/ui Dialog and Alert Dialog ([its components](https://ui.shadcn.com/docs/components)).
- **Banner.** "Banner is used to highlight important information" ([Primer's components](https://primer.style/product/components/)).
- **Hit target.** To WCAG, a target is the "region of the display that will accept a pointer action" ([Target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)). A target is also what a link opens, so say "hit target", as [react-resizable-panels](https://github.com/bvaughn/react-resizable-panels) does.
- **Switch.** "A switch is an input widget that allows users to choose one of two values: on or off" ([ARIA's patterns](https://www.w3.org/WAI/ARIA/apg/patterns/)).
- **Thumb, typeahead.** Radix's Switch has "The thumb that is used to visually indicate whether the switch is on or off" ([Switch](https://www.radix-ui.com/primitives/docs/components/switch)), and its menus have "Typeahead support" ([Dropdown Menu](https://www.radix-ui.com/primitives/docs/components/dropdown-menu)).
- **Decorative.** "Decorative images don't add information to the content of a page" ([Decorative images](https://www.w3.org/WAI/tutorials/images/decorative/)).
- **Flag.** "Customize Claude Code's behavior with these command-line flags" ([CLI reference](https://code.claude.com/docs/en/cli-reference)). Electron alone says switches: "Command line switches supported by Electron" ([Command line switches](https://www.electronjs.org/docs/latest/api/command-line-switches)).
- **Position.** dnd kit tells screen readers that an "Item was moved to position 2 of 5", and says to "use positions rather than indices" there ([Accessibility](https://dndkit.com/guides/accessibility)).
- **Truncated.** Tailwind's `truncate` is "to prevent text from wrapping and truncate overflowing text with an ellipsis (…)" ([text-overflow](https://tailwindcss.com/docs/text-overflow)).
- **Indeterminate.** "A checkbox can be in an indeterminate state" ([Checkbox](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/checkbox)).
- **Iteration.** The `animationiteration` event "is fired when an iteration of a CSS Animation ends, and another one begins" ([animationiteration](https://developer.mozilla.org/en-US/docs/Web/API/Element/animationiteration_event)).
- **Syntax highlighting.** GitHub: "You can add an optional language identifier to enable syntax highlighting in your fenced code block" ([Code blocks](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-and-highlighting-code-blocks)).

## Dictation

- **Dictation.** VS Code's "Built-in dictation" "converts your speech to text" ([Voice](https://code.visualstudio.com/docs/configure/accessibility/voice)), and Codex has "voice dictation" ([Voice](https://learn.chatgpt.com/codex/features/voice)).
- **Transcribe.** OpenAI's [Speech to text](https://developers.openai.com/api/docs/guides/speech-to-text) guide transcribes audio.
- **Start, finish, cancel.** VS Code has "Voice: Start Dictation in Editor" and "Voice: Stop Dictation in Editor" ([Voice](https://code.visualstudio.com/docs/configure/accessibility/voice)). Here two buttons end it, one that keeps what you said and one that drops it, so they're Finish dictation and Cancel dictation.
- **No speech detected.** The browser's own error `no-speech` is "No speech was detected" ([SpeechRecognitionErrorEvent](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognitionErrorEvent/error)).
- **Segment, no-speech threshold.** Whisper transcribes in "segments", and has a `no_speech_threshold` ([transcribe.py](https://github.com/openai/whisper/blob/main/whisper/transcribe.py)).
- **Key-value cache, generation config.** "A KV cache stores these calculations so they can be reused without recomputing them" ([Cache strategies](https://huggingface.co/docs/transformers/main/en/kv_cache)), and a GenerationConfig "holds a configuration for a generation task" ([Generation](https://huggingface.co/docs/transformers/main/en/main_classes/text_generation)).

## Performance

- **Input delay, processing duration, presentation delay.** The three parts of an interaction ([Optimize INP](https://web.dev/articles/optimize-inp)).
- **Long animation frame.** "A long animation frame is when a rendering update is delayed beyond 50 milliseconds" ([Long animation frames](https://developer.chrome.com/docs/web-platform/long-animation-frames)). The Performance page measures them through that API.
- **Median, 95th percentile.** Node's histograms give "the value at the given percentile" ([Performance measurement APIs](https://nodejs.org/api/perf_hooks.html)), and for INP "a good threshold to measure is the 75th percentile of page loads" ([Interaction to Next Paint](https://web.dev/articles/inp)).
- **Hardware acceleration.** Electron's `app.isHardwareAccelerationEnabled()` says "whether hardware acceleration is currently enabled" ([app](https://www.electronjs.org/docs/latest/api/app)).
- **Heap allocated.** Chromium's `totalJSHeapSize` is "The total allocated heap size, in bytes" ([Performance.memory](https://developer.mozilla.org/en-US/docs/Web/API/Performance/memory)).
- **System.** Electron's `getSystemMemoryInfo()` gives "memory usage statistics about the entire system" ([process](https://www.electronjs.org/docs/latest/api/process)), and Node's `os.totalmem()` "the total amount of system memory" ([OS](https://nodejs.org/api/os.html)).
- **DOM elements.** Lighthouse "reports the total DOM elements for a page" ([Avoid an excessive DOM size](https://developer.chrome.com/docs/lighthouse/performance/dom-size)).
- **Main and renderer process.** "you control two types of processes: main and renderer" ([Electron's process model](https://www.electronjs.org/docs/latest/tutorial/process-model)).

## Code and tests

- **Mock.** The usual word for what a test uses in place of the real thing, as in Node's own [mocking](https://nodejs.org/api/test.html#mocking), and the one this app's flags already have. Gerard Meszaros's names tell mocks, stubs and fakes apart ([Test Double](https://martinfowler.com/bliki/TestDouble.html)), which nothing here needs.
- **Exit code, terminated.** "If the process exited, `code` is the final exit code of the process", and "If the process terminated due to receipt of a signal, `signal` is the string name of the signal" ([Child process](https://nodejs.org/api/child_process.html)).
