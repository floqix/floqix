import type { Review } from '@/lib/interfaces/Review';
import { AnswerTimelineDemo } from './components/answer-timeline-demo/AnswerTimelineDemo';
import { PlainFiguresDemo } from './components/plain-figures-demo/PlainFiguresDemo';
import { StatTilesDemo } from './components/stat-tiles-demo/StatTilesDemo';
import { VitalsListDemo } from './components/vitals-list-demo/VitalsListDemo';

// How a Performance tab beside the Artifacts tab in a chat's side panel shows how the
// chat's session is doing and the hardware it takes.
export const review: Review = {
  title: 'A Performance tab in the side panel',
  intro:
    "The chat's side panel gets two tabs: Artifacts, what Claude made, as the panel lists it now, and Performance, how the chat's session is doing and what it takes from the computer. The tabs take the place of the panel's title, drawn as the app's tabs are on the Performance page and in Add a host, a grey track with the open tab in white, and the line that counted the commits now opens the Artifacts tab. (Carbon and Primer would draw tabs in a panel as underlined words, a look the app has nowhere yet.) Every option shows the same figures, ones the app has or can get: from claude's own reports, how long Claude worked and on what, its tool calls, the tokens it used, what they'd cost at API prices and how full the context window is; and from the system, as the Performance page already measures each claude it starts, the CPU and memory of the chat's claude with everything it runs, and of the whole computer. They differ in how they show them. Of the AI coding tools looked at below, none shows the CPU or memory a session takes, so that half follows resource monitors. Each option is drawn in a small copy of a chat, on a made-up session that goes on live, a reading every 2 s: Claude runs the tests, edits a file, waits for you to allow a push and writes its answer. Its context window passes 70% as you watch, which gives the Performance tab's name the Performance page's orange mark, red from 90%, until Claude compacts the conversation. Try each at the panel's narrowest, 340 px. Nothing here is measured.",
  research: [
    {
      name: 'Claude Code',
      what: "/usage prints the session as lines of text: its estimated cost, which on a Pro or Max plan it says isn't what you pay, API time against wall time, lines changed, tokens by kind and model, and the prompt cache's hit rate. /context draws the context window as a grid by category.",
      url: 'https://code.claude.com/docs/en/costs',
    },
    {
      name: 'Gemini CLI',
      what: "/stats splits the session's time into the model's and the tools', each with its share of the time Claude was active, beside the wall time, and counts the tool calls that worked and failed.",
      url: 'https://github.com/google-gemini/gemini-cli/blob/main/docs/reference/commands.md',
    },
    {
      name: 'Cline',
      what: "The task's header shows its estimated cost, updated after every request, and a bar of how full the context window is, with the tokens sent and received.",
      url: 'https://docs.cline.bot/core-workflows/task-management',
    },
    {
      name: 'Cursor, now Grok Build',
      what: 'A ring beside the prompt opens a tray with the context window as a bar split into eight categories, and a list of them; pointing at either lights up the category in both. When an update took the ring’s figure away, users asked for it back.',
      url: 'https://docs.grok.com/build/agents-window/agent/prompting',
    },
    {
      name: 'GitHub Copilot in VS Code',
      what: "Pointing at the context control in the chat's input shows the tokens by category, with the session's cost and tokens so far; pointing at a reply shows that turn's.",
      url: 'https://code.visualstudio.com/docs/agents/guides/optimize-usage',
    },
    {
      name: 'OpenCode',
      what: "A Context panel in its sidebar shows the session's tokens, how full the context is and its cost. Users found the cost left out what subagents spent, in one case 84% of it.",
      url: 'https://github.com/anomalyco/opencode/issues/13003',
    },
    {
      name: 'Aider',
      what: 'One line after each reply: the tokens sent, written to and read from the cache, and received, then what the reply cost and what the session has.',
      url: 'https://github.com/Aider-AI/aider/blob/main/aider/coders/base_coder.py',
    },
    {
      name: 'Langfuse',
      what: 'A trace as a tree and a timeline: each step with its time and cost, summed at every level, coloured once it takes half or three quarters of the whole. LangSmith draws a trace as a waterfall the same way.',
      url: 'https://langfuse.com/changelog/2024-10-10-text-color-for-latency-and-costs',
    },
    {
      name: 'Windows Task Manager',
      what: "Its Performance tab lists the computer's parts down the left, each with a small live graph, beside one large graph of the part you pick; double-clicking that graph leaves it alone in a small summary view. Its CPU is a share of the whole computer, so on 8 logical processors 12.5% is one of them.",
      url: 'https://blogs.windows.com/windowsexperience/2013/06/06/windows-8-task-manager-in-depth/',
    },
    {
      name: 'Xcode',
      what: "Gauges for the running app's CPU, memory, energy, disk and network down the Debug navigator, over the last 10 s, each opening a report of its own. The memory report keeps the highest value seen, and colours when the system would warn and when it may end the app.",
      url: 'https://developer.apple.com/documentation/xcode/gathering-information-about-memory-use',
    },
    {
      name: 'Chrome DevTools',
      what: "The Performance monitor lists its metrics with live values beside lanes on one time axis, read every 500 ms and drawn 10 px a second, so a 500 px panel holds about 50 s. The CPU lane is fixed at 100%; the others rescale themselves.",
      url: 'https://github.com/ChromeDevTools/devtools-frontend/blob/main/front_end/panels/performance_monitor/PerformanceMonitor.ts',
    },
    {
      name: 'Android Studio',
      what: "Its live view stacks the app's CPU, its threads' states and its memory on one timeline, and draws the rest of the computer's CPU beside the app's for comparison.",
      url: 'https://developer.android.com/studio/profile/inspect-app-live',
    },
    {
      name: 'macOS Activity Monitor',
      what: "Tabs over one table of processes, and on the Memory tab a Memory Pressure graph in green, yellow or red in place of the memory used, as Apple notes free memory alone doesn't make a Mac faster.",
      url: 'https://support.apple.com/guide/activity-monitor/check-if-your-mac-needs-more-ram-actmntr34865/mac',
    },
    {
      name: 'Docker',
      what: "docker stats lists each container's CPU, its memory used against its limit, its I/O and its processes, leaving out cache the system can take back; Docker Desktop's Stats tab graphs them over time.",
      url: 'https://docs.docker.com/reference/cli/docker/container/stats/',
    },
    {
      name: 'Coder',
      what: "A workspace's page shows its CPU, memory and disk as small labels over values, which turn grey with “This data is stale” when they stop coming, and red on an error.",
      url: 'https://coder.com/docs/admin/templates/extending-templates/agent-metadata',
    },
    {
      name: 'Grafana',
      what: 'The Stat panel: a large figure with a sparkline behind it, coloured by thresholds. The sparkline hides itself when the panel gets too small, and the figure stays.',
      url: 'https://grafana.com/docs/grafana/latest/panels-visualizations/visualizations/stat/',
    },
    {
      name: 'Nielsen Norman Group',
      what: "Tabs suit views you don't need side by side, with labels of a word or two in one row and the open tab marked more than one way; and progressive disclosure keeps detail one level down, as more than two levels rarely work.",
      url: 'https://www.nngroup.com/articles/tabs-used-right/',
    },
    {
      name: 'Edward Tufte',
      what: 'Sparklines: small, intense, word-sized graphics set beside the figure they trend, with no frame and no axes.',
      url: 'https://www.edwardtufte.com/notebook/sparkline-theory-and-practice-edward-tufte/',
    },
    {
      name: 'Stephen Few',
      what: 'A figure on its own means little: compared to what? Give each a target or its history, and use bars rather than gauges, which take a lot of room to say little.',
      url: 'https://www.perceptualedge.com/articles/Whitepapers/Common_Pitfalls.pdf',
    },
    {
      name: 'Google’s SRE book',
      what: "The four golden signals: latency, traffic, errors and saturation. For a chat: how long Claude takes, the tokens, the tool calls that fail, and how full the context window, the CPU and the memory are.",
      url: 'https://sre.google/sre-book/monitoring-distributed-systems/',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'Figures on cards, then graphs',
      summary:
        "Four cards for the chat: how long Claude worked, the tokens, the cost and the context window, each with its last 12 answers as columns, the latest in near-black, or a bar for the context. Under them, the CPU and memory of the chat's processes in graphs of the last two minutes, drawn as the Performance page's CPU graphs are, and the computer's CPU and memory on two more cards. The cards sit four to a row once the panel is wide.",
      Demo: StatTilesDemo,
      pros: [
        'Each figure reads at a glance, large and on its own card, and its columns show at once whether this answer is heavier than the ones before.',
        "The graphs are the Performance page's, so the two read alike.",
        'The most familiar: a row of figures over graphs is how most dashboards start.',
      ],
      cons: [
        "The most room: at 500 px the processes' graphs are half below the fold, and the computer's cards out of sight.",
        'Says what, not why: nothing ties a climb in the CPU to the command that caused it.',
        'Four cards of the same weight give the eye no place to start.',
      ],
      basis: "Grafana's Stat panel, a large figure with a sparkline, and the Performance page's CPU graphs",
    },
    {
      letter: 'B',
      name: 'One list of vitals, each opening in place',
      summary:
        "Each figure is a row of one list, in three groups, This chat, This chat's processes and This computer: its name, a small trend, the last 12 answers as columns or the last two minutes as a sparkline, and the figure now. A row opens in place to show what's behind it: where Claude's time went, the tokens by kind, what the cost means, the context window in full, or a graph of the CPU or memory with each process under the chat by name, so you see it's the tests. The rows stay whole at 340 px, the trend giving way first.",
      Demo: VitalsListDemo,
      pros: [
        'All of it fits one screen at any width: eight rows, a line each.',
        "The chat and its hardware read the same way, a row each, so what comes later, such as a host's CPU, is one more row.",
        "Calm while Claude works, with the detail a click away: the open CPU row names the processes under the chat.",
      ],
      cons: [
        'A small trend has no scale: the columns say this answer took longer than the others, not how long.',
        "What's behind a figure takes a click, and the rows under one you open move down.",
        'Two kinds of trend in one column, answers and minutes, which the groups’ headings have to tell apart.',
      ],
      basis:
        "Windows Task Manager's list of the computer's parts and Xcode's gauges, each opening a view of its own; Cursor's and Copilot's small figures that open their breakdown; Gemini CLI's split of the time",
    },
    {
      letter: 'C',
      name: 'Answers on a timeline',
      summary:
        "The last 10 minutes on one time axis: the CPU and memory of the chat's processes over a strip of what Claude was doing, thinking in blue, running tools in near-black, waiting for you in amber, so a climb in the CPU lines up with the tests that caused it. Point at it, or use the arrow keys, for the reading then. Under it, Claude's answers, the latest first, each with where its time went, its tool calls, tokens, cost and peak CPU; pointing at one marks its stretch on the timeline. A line at the top sums the chat up.",
      Demo: AnswerTimelineDemo,
      pros: [
        'Answers why: a slow answer shows whether its time went on the model, on a command or on waiting for you.',
        'The chat and its hardware share one axis, so a busy computer is tied to the command that made it busy.',
        'Waiting for you has its own colour: the time a permission mode could save.',
      ],
      cons: [
        'The most to build and to read: three lanes, a legend and a list.',
        "Its 10 minutes need the app to measure the chat's processes all the time claude runs, not only while the tab is open, and the measuring itself costs CPU: on Windows, a WMI query of every process every 2 s.",
        'Cramped at 340 px, where 10 minutes get about 150 px.',
      ],
      basis: "Chrome DevTools' Performance monitor and Android Studio's lanes on one time axis, and Langfuse's and LangSmith's traces, each step with its time and cost",
    },
    {
      letter: 'D',
      name: 'Plain figures, as on the Performance page',
      summary:
        "The Performance page's own sections, rows and table, and no graphs: This chat, with how long Claude worked, where the time went, the tool calls, tokens, cost and context window, each figure with a line on what it means; This chat's processes, a table of claude and everything it runs, each with its CPU and memory now; and This computer.",
      Demo: PlainFiguresDemo,
      pros: [
        "The least to build, and it looks like the Performance page because it's drawn with the page's own parts.",
        'Every figure is text with its meaning under it, which a screen reader reads as it is.',
        'Fits any width: nothing in it needs a scale.',
      ],
      cons: [
        "No trends: you see the CPU now, not that it's been at 40% for a minute, and the figures jump every 2 s.",
        'The longest: the processes are below the fold at 500 px.',
        'Reads as a report, for looking things up rather than for a glance.',
      ],
      basis: "Claude Code's /usage and Gemini CLI's /stats, lines of figures, and VS Code's Process Explorer, a table with no graphs",
    },
  ],
  recommendation:
    "B. It holds at every width, as Task Manager's list does, reads the same for the chat and its hardware, and keeps the detail one level down, where an open row answers why: the processes under the chat by name, or where Claude's time went, with waiting for you in amber, taken from C. Whichever you pick, four things go with it: the tab's name takes a mark when a figure crosses its threshold, never a ticking number; each figure says what it counts, subagents included, and what its 100% is, as figures that left things out or disagreed are what Cursor's and OpenCode's users complained of; the processes are measured only while the tab shows, as the Performance page measures, so its graphs fill in from the right as it opens; and a commit that arrives while Performance is open lights up the Artifacts tab rather than switching to it.",
  wide: true,
};
