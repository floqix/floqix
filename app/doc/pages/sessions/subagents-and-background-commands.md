# Subagents and background commands

Claude can split work between subagents, and leave commands running in the background. See what each one is doing, and stop it if you have to.

![The text box, with a ring around two buttons under it, 3 agents and 1 command. Each has a green mark before its number.](../../images/background-work.webp)

Each kind has a button under the text box, once Claude has started one in the session. Its number is how many are at work now. The mark before it is green while one works, red once one has failed, and grey otherwise.

## Follow the subagents

Click the button that says how many agents there are. The agent map shows every subagent that Claude has started in the session, with how long it has worked and how many tokens it has used. To the right of one are those that it started in turn.

![The agent map. Lines join the session to its four subagents. Three are working, and one has finished. Each has its time and its tokens.](../../images/agent-map.webp)

Click a subagent for its card:

![The card of a subagent that's working, with the command that it's running now, its prompt, its four tool calls, and the buttons Open transcript and Stop agent.](../../images/agent-card.webp)

| On the card | What it shows or does |
| --- | --- |
| **Now** | What the subagent is doing. Once it has ended, its report is here, or why it failed. |
| **Prompt** | What Claude asked it to do. |
| **Tool calls** | What it has done so far, such as the files it read and the commands it ran. |
| **Open transcript** | Shows its steps one by one, with what came of each. |
| **Stop agent** | Stops this subagent, while the turn that started it is under way. |

A subagent that works in the background, or that another subagent started, has neither steps nor a report here, as Floqix doesn't get them.

## See what a command prints

Click the button that says how many commands there are. It lists those that Claude left running, such as a dev server, and those that have ended. Click one for its card:

![The card of a command that's running, npm run dev, with what it has printed, and the buttons Copy command and Stop command.](../../images/command-card.webp)

It shows the end of the output and follows along while the command runs. Once Floqix has restarted, the output of earlier commands isn't available.

Commands that a subagent started while it worked in the background aren't listed.

## While they're at work

- **The session counts as working.** It has the spinner in the sidebar, and it takes one of the places that [the project's limit](../projects/concurrent-sessions.md) has for its sessions.
- **You aren't notified that Claude is done** until they've all ended. If Claude left a dev server running that you don't need, stop it. [Notifications](../sessions.md#notifications) says what else you're told.
- **Closing Floqix ends them on your local machine.** In a container or on an SSH host, [they go on](../hosts.md#what-keeps-going-without-floqix).
