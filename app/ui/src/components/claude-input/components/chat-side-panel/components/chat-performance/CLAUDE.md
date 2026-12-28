# ChatPerformance

The side panel's Performance tab: the session's CPU and memory usage on the local machine, live. A bar for CPU and one for Memory, each of all the system has, show how much this session uses, near-black, how much the rest of the system does, grey, and what's free, which is written over the bar. The line under the title counts the session's processes, its claude and everything running under it, such as the commands Claude runs. While none run, as before the first message, it says "Nothing running", and the bars still show how much room the system has.

- The user picked it from a design review of how to show a session's resource usage, and asked for these two bars alone for now, without the subagents: in the review, a list of them came under the bars, each opening a page of its own with its processes. It was picked over two graphs with one list of every agent and its processes, a stacked graph with a band for each agent, and a lane for each agent on one time axis.
- It's measured only while the tab shows, every five seconds, and afresh each time it opens. So it keeps no history, and nothing says that a session uses a lot while its tab is closed.
- As on the Performance page, CPU is a share of all the system's cores together, and what runs apart from claude, such as a Docker container, isn't counted (see `src/components/performance-monitor/CLAUDE.md`).
- A session on a host isn't measured yet, and the tab says so.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `in-a-container.png`: a session in a container, which the tab says it can't measure.
