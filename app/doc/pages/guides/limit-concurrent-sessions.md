# Limit how many Claude Code sessions run at once

Set how many of a project's sessions run at the same time. The rest wait their turn and start by themselves. There's no limit until you set one.

A limit of 1 keeps two sessions from changing the same files at the same time. A higher one helps on a server with little memory, or when your plan's usage limits have to last.

## Set the limit

1. ### Open the project's settings

   In the sidebar, open the project's ![actions](../../icons/dots-vertical.svg) menu and click **Project settings**.

   ![A project in the sidebar with its menu open: Rename, Project settings, and Delete project.](../../images/project-menu.webp)

2. ### Enter a number and save

   Click the **Settings** tab and open **Advanced**. Under **Concurrent sessions**, choose **At most**, enter a number from 1 to 99, and click **Save**.

   ![A project's Settings tab. Under Advanced, its concurrent sessions are limited to at most 3.](../../images/limit-setting.webp)

You can also set it as you create a project, under **Advanced** in the New project dialog.

## What happens at the limit

A session that waits says where it is in line. In the sidebar, it has an hourglass.

![A session that waits its turn. Its chat says Next in line, and that its project runs at most 1 concurrent session, with Start now and Change limit.](../../images/limit-waiting.webp)

| Button | What it does |
| --- | --- |
| **Start now** | Starts this session at once, over the limit. |
| **Change limit** | Opens the project's settings at its limit. |
| **Stop** | Takes your message back into the text box. |

What waits keeps its place when you close Floqix and goes on once you open it again. Nothing starts while Floqix is closed or can't reach the host that the project is on.

## Which sessions count

| Session | Does it count? |
| --- | --- |
| **Claude is working** | Yes, until it's done. It goes straight on to the messages you've queued. |
| **A command or subagent runs in the background** | Yes, until that ends. |
| **Claude waits for your permission or an answer** | No, so another session can start. Once you answer, this one may wait its turn. |
| **Claude is done, or stopped on an error** | No. |

Each project has its own limit. The sessions of other projects, and those outside any project, don't count towards it.

## Change or remove the limit

Lowering it stops nothing that runs: sessions over the limit finish their turn, then wait for the next one. To remove it, choose **Unlimited** and click **Save**.
