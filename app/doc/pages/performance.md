# Performance

When Floqix feels slow, the Performance page helps you find out why. It shows how quickly Floqix responds, what it uses, and how it runs.

![The Performance page, open on Responsiveness. Each of the 36 keys pressed took under 50 ms to show. After the name of the Setup tab is a red circle.](../images/performance.webp)

## Find out what makes Floqix slow

1. ### Clear the figures

   Click **Performance** in the sidebar, then **Clear**, so that it measures from now on.

2. ### Do what felt slow

   Go back to your session and do it again, such as typing a message.

3. ### See which tab is marked

   Open **Performance** again. An orange triangle after a tab's name says that something there is worth a look. A red circle says that something there likely slows Floqix.

These are the tabs:

| Tab | What it shows |
| --- | --- |
| **Responsiveness** | How long the keys that you pressed took to show, and what held them up. Under 50 ms feels immediate, and from 100 ms you feel the lag. |
| **Processes** | The CPU and memory that Floqix uses, and each Claude Code that it runs on your local machine, with the commands that Claude started. |
| **Setup** | How Floqix runs, such as whether hardware acceleration is on, and how much it has open. Every chat counts, even one that you aren't looking at. |
| **Events** | [What Floqix has recorded](#see-what-floqix-has-recorded), rather than how fast it is. |

If Floqix stays slow, [open an issue](https://github.com/floqix/floqix/issues/new?template=problem.yml) and say what's marked. If it hangs for a moment, add [what it recorded of that](#see-what-floqix-has-recorded).

To see what a single session uses, open **Performance** in [its side panel](sessions/side-panel.md#see-how-much-a-session-uses). Neither counts Claude Code in a container or on an SSH host, or what runs apart from it, such as a Docker container.

## See what Floqix has recorded

**Events** lists what Floqix has recorded of your sessions, on your local machine and on your hosts: each message and answer that you sent, and each time that Claude started to work, needed you, or was done. Click one to see its details, as JSON.

It also lists when Floqix hung, which is when it took 200 ms or more to respond to you. The details of a **PageHangEvent** say what you clicked or pressed, how long it took, and what the time went on. They have no names, text, or paths from your sessions, so you can add them to an issue.

It shows the newest 100, and **Show 100 older**, under them, adds more. New ones show once you click **Refresh**.

Nothing deletes these yet, not even deleting the session. [What Floqix stores and sends](../../../docs/guide.md#what-floqix-stores-and-sends) says where they are, and how much of a message they have.
