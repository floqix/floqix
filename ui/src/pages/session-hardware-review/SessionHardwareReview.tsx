import type { Review } from '@/lib/interfaces/Review';
import { AgentLanesDemo } from './components/agent-lanes-demo/AgentLanesDemo';
import { AgentPagesDemo } from './components/agent-pages-demo/AgentPagesDemo';
import { SplitGraphDemo } from './components/split-graph-demo/SplitGraphDemo';
import { UsageListDemo } from './components/usage-list-demo/UsageListDemo';

// How the Performance tab in the chat's side panel shows the hardware that a session uses:
// the session as a whole, each agent, and each process.
export const review: Review = {
  title: 'A session’s hardware usage in the Performance tab',
  intro:
    'The tab shows the CPU and memory a session uses: as a whole, by agent, and by process. One limit shapes every option. Subagents run inside the same claude process as the main agent, so the operating system has no figure for a subagent on its own. What it can measure is the commands each one runs, so that’s what an agent’s figures are here. Claude Code itself has a row of its own, shared by every agent, and an agent that runs no command shows a dash rather than 0%. The options show the same figures and differ in what’s in view and what takes a click. Each demo is a simulated session with a new reading every 2 s: nothing here is measured. Over each one, switch to a quiet session or to 14 agents, and set the panel to 340, 500 or 700 px wide.',
  research: [
    {
      name: 'What people report',
      what: 'Across 29 threads and posts about Claude Code and Codex: processes left running (76 people), memory (51), and a busy CPU while nothing goes on (27). Nobody asked for GPU or network. One leftover command “held one core for about 35 hours until I found it and killed it by hand”.',
      url: 'https://github.com/anthropics/claude-code/issues/109754',
    },
    {
      name: 'Whose process it is',
      what: '“Nothing in the harness showed which agent was responsible”, one report says. People ask which subagent started a process, and to stop it. Nobody in those threads asked to see a subagent’s own CPU or memory.',
      url: 'https://github.com/anthropics/claude-code/issues/91081',
    },
    {
      name: 'Claude Code',
      what: 'A background subagent can leave a command running past the end of its turn, and up to 64 subagents can run at once. /tasks lists background commands with the subagent behind each, but nothing found says it shows CPU or memory.',
      url: 'https://code.claude.com/docs/en/sub-agents',
    },
    {
      name: 'Superset',
      what: 'A page in its settings with CPU and memory graphs of the last 5 minutes over one list of projects, workspaces and terminal sessions, sorted by memory. It reads every 2 s, only while the page is open, and shows no subagents or processes.',
      url: 'https://github.com/superset-sh/superset/blob/main/apps/desktop/src/renderer/routes/_authenticated/settings/usage/components/UsageResourcesPage/UsageResourcesPage.tsx',
    },
    {
      name: 'Orca',
      what: 'A popover on its status bar: a memory bar split by owner over a tree of projects, workspaces and chats, each with CPU and memory. The button that opens it counts the terminals left behind. No subagents or processes here either.',
      url: 'https://github.com/stablyai/orca/tree/main/src/renderer/src/components/status-bar/resources',
    },
    {
      name: 'cctop',
      what: 'A terminal monitor that lists subagents and child processes under each Claude Code session. A subagent’s row has a line through PID, memory and CPU, as subagents “run in-process, so they never appear in the process table”.',
      url: 'https://github.com/stefanprodan/cctop',
    },
    {
      name: 'agent-top',
      what: 'Draws a session as lanes, like a Git graph: each subagent branches off the turn that started it and joins again where it returned.',
      url: 'https://raw.githubusercontent.com/kannandreams/agent-top/main/docs/screenshots/ui-run-graph.png',
    },
    {
      name: 'Docker Desktop',
      what: 'Its Resource Usage extension puts CPU and memory totals over one table, where a project’s row is the sum of its containers and opens in place.',
      url: 'https://www.docker.com/app/uploads/2022/11/docker-resource-usage.jpg',
    },
    {
      name: 'Firefox',
      what: 'A new list of tabs made for its sidebar: name, memory, CPU and one button in each row, sorted by memory, with groups that open in place. Rows hold their order until 5 s after the mouse last moved.',
      url: 'https://github.com/mozilla-firefox/firefox/blob/main/toolkit/components/aboutprocesses/content/aboutProcesses.js',
    },
    {
      name: 'Windows Task Manager',
      what: 'A group keeps its total when you open it. For machines with many processors, Microsoft replaced a graph for each with a heat map, as “at scale, it is pretty hard to compare moving line graphs”.',
      url: 'https://learn.microsoft.com/en-us/archive/blogs/b8/using-task-manager-with-64-logical-processors',
    },
    {
      name: 'VS Code',
      what: 'All its extensions run in one process, and its Process Explorer shows that process as one row, extensionHost, with no split between them. Claude Code and its agents are the same case.',
      url: 'https://github.com/microsoft/vscode/wiki/Performance-Issues',
    },
    {
      name: 'Nx',
      what: 'Counts a task’s processes with everything they start. Where tasks share one: “Do not divide the values equally without evidence.” And “missing data isn’t zero usage”.',
      url: 'https://nx.dev/docs/kb/read-resource-utilization-reports.md',
    },
    {
      name: 'Visual Studio',
      what: 'Memory and CPU graphs over a list, in a panel 375 px wide. Picking a stretch of time on the graphs filters the list to it.',
      url: 'https://learn.microsoft.com/en-us/visualstudio/profiling/media/visualstudio/prof-tour-cpu-and-memory-graph.png',
    },
    {
      name: 'Android Studio',
      what: 'Its live view stacks CPU in two colours, the app and everything else, and memory in four. With that few, a stack reads clearly.',
      url: 'https://developer.android.com/static/studio/images/profiler-live-view.png',
    },
    {
      name: 'Bazel',
      what: 'Its profile has a lane for each worker thread under its CPU and memory, all on one time axis, in a picture about 2,000 px wide.',
      url: 'https://bazel.build/docs/images/json-trace-profile.png',
    },
    {
      name: 'Xcode',
      what: 'Its sidebar gives CPU, memory, disk and network a row each, with the figure and a small graph. A click opens a full report.',
      url: 'https://help.apple.com/xcode/mac/current/en.lproj/Art/dn_debug_guages.png',
    },
    {
      name: 'Depot',
      what: 'A panel about 510 px wide beside a job’s log, with a card for each process: average and peak CPU and memory, its PID and a graph. Three cards fit on a tall screen, and the step it shows ran 225 processes.',
      url: 'https://depot.dev/images/comprehensive-metrics-side-panel.webp',
    },
    {
      name: 'Javed and others, 2010',
      what: 'A graph for each series was quickest for comparing different moments, and one graph with every line was quickest for finding the highest at one moment. Stacked graphs were dropped after a pilot as “mostly unsuitable”.',
      url: 'https://cs.au.dk/~elm/pdf/multilinevis.pdf',
    },
    {
      name: 'Heer and others, 2009',
      what: 'Line graphs read nearly as well at 24 px tall as at 48 px, and worse below that. The small graphs here are 24 px.',
      url: 'https://hci.stanford.edu/courses/cs448b/w09/Heer-Horizon.pdf',
    },
    {
      name: 'Kobsa, 2004',
      what: 'None of five ways to draw a tree of files did much better than a plain tree list. The list did worst where a total was hidden in closed folders, so here a closed row shows its total.',
      url: 'https://ics.uci.edu/~kobsa/papers/2004-InfoVis-kobsa.pdf',
    },
    {
      name: 'Nielsen Norman Group',
      what: 'Opening a row in place keeps the other rows in view, but people leave rows open, so they pile up.',
      url: 'https://www.nngroup.com/articles/data-tables/',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'One list under the graphs',
      summary:
        'Two graphs of the last 5 minutes, CPU and memory, with the session in black and your whole local machine in orange. Under them, one list of what the session is made of: each agent, Claude Code itself and the MCP servers, sorted by memory or CPU. A row opens in place to the commands the agent runs, down to each process, with Stop. Point at a row to see its share in both graphs, or at a graph to turn every row to that moment. A banner says when a command still runs after its agent ended.',
      Demo: UsageListDemo,
      pros: [
        'The session, every agent and every process in one view, and the rows add up to what your local machine has in use.',
        'Answers what people ask most: what’s still running, what takes the memory, who started it, and how to stop it.',
        'Holds up with 14 agents and at 340 px, and needs no new colours.',
      ],
      cons: [
        'The graphs show when usage jumped, but not whose it was until you point at them.',
        'Rows left open make the list long.',
        'The small graph in each row shows only CPU, and goes once the panel is under 440 px.',
      ],
      basis: 'Docker’s Resource Usage extension, Superset’s resources page and Firefox’s sidebar list',
    },
    {
      letter: 'B',
      name: 'One graph, split',
      summary:
        'One graph of the last 5 minutes, stacked: a colour for each of up to five agents, and grey for the other agents and for what they share. The list under it is its key, with what each agent uses now and its peak. Clicking an agent splits the graph by its processes instead. A switch changes between CPU and memory.',
      Demo: SplitGraphDemo,
      pros: [
        'Shows whose a peak was without pointing at anything.',
        'Splits the same way at both levels: the session by agent, then an agent by process.',
        'The least to take in: one graph and a short list.',
      ],
      cons: [
        'Tells agents apart by colour, in an app that has almost none. With 14 agents, nine share one grey band.',
        'Each band stands on the ones under it, so it’s hard to say which is taller or whether one grew.',
        'You see CPU or memory, never both.',
      ],
      basis: 'Android Studio’s live view and Nx Cloud’s stacked view',
    },
    {
      letter: 'C',
      name: 'A lane per agent',
      summary:
        'The last 10 minutes on one time axis: the session at the top, then a lane for each agent in the order they started, with a thick line under it while a command runs. Agents that ended keep their lanes. Pointing at a moment marks it in every lane. A lane opens in place to its processes and earlier commands, and a switch changes between CPU and memory.',
      Demo: AgentLanesDemo,
      pros: [
        'Shows what ran when: which agents worked at the same time, and whose each peak was.',
        'A command that outlived its agent shows: the agent’s dot is grey, yet its lane runs on.',
        'A graph for each agent compares well over time, even with many of them.',
      ],
      cons: [
        'Long: with 14 agents it scrolls, and the ones at work sit among those that ended.',
        'Slowest for who uses the most now, as the lanes aren’t sorted by it.',
        'You see CPU or memory, never both.',
      ],
      basis: 'agent-top’s run graph and Bazel’s profile',
    },
    {
      letter: 'D',
      name: 'A page per agent',
      summary:
        'Two bars, CPU and memory, say how much of your local machine this session uses, how much everything else does, and what’s free. Under them, a list of agents with a small graph each. Clicking one opens its page in the list’s place: both graphs, every process with its PID, and its earlier commands. The back arrow or Escape goes back.',
      Demo: AgentPagesDemo,
      pros: [
        'Says what’s free, so you know whether there’s room for another agent.',
        'The most detail on one agent: both graphs, and every process with its PID.',
        'Works as a commit does on the Artifacts tab.',
      ],
      cons: [
        'A page hides the other agents, so you can’t compare them.',
        'Finding one process can take a visit to several pages.',
        'The session as a whole has no graph, so you can’t see when its usage jumped.',
      ],
      basis: 'Xcode’s gauges and Depot’s process cards',
    },
  ],
  recommendation:
    'A. It has the session, every agent and every process in one list, the heaviest first, with CPU and memory side by side. So it answers what people ask most: what’s still running, what takes the memory, who started it, and how to stop it. It’s also the shape of the closest products, and it holds up with 14 agents at 340 px. C is better for looking back at what ran when, and could come later as a second view. Two more things to decide: whether to keep measuring at a slower rate while the tab is closed, so that the graphs and peaks are there when you open it, and whether the Performance tab shows an indicator when a command outlives its agent.',
  wide: true,
};
