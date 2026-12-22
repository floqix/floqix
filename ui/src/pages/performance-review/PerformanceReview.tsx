import type { Review } from '@/lib/interfaces/Review';
import { FindingsDemo } from './components/findings-demo/FindingsDemo';
import { OverlayDemo } from './components/overlay-demo/OverlayDemo';
import { TabsDemo } from './components/tabs-demo/TabsDemo';
import { TimelineDemo } from './components/timeline-demo/TimelineDemo';
import { VitalsDemo } from './components/vitals-demo/VitalsDemo';

// How the Performance page shows its figures: what other products report about speed and
// how they show it, and five ways the page could, each drawn with the page's own sections
// over the same made-up figures (see SampleFigures).
export const review: Review = {
  title: 'How the Performance page shows its figures',
  intro:
    "The Performance page is there to find what makes the app slow, lag as you type above all. Today it shows everything at once: eight sections, five tables and some forty figures, each section in its own words (how long keys took to show, frames over 50 ms, event loop delay, busy, to answer) and over its own stretch of time (since Clear, the last 2 seconds, the last 2 minutes, or now), with nothing at the top that says whether anything is wrong or where to look. The products below measure much what the page does: first and above all how long input takes to show, rated against fixed thresholds by a slow percentile rather than an average; then the frames that stall; then each process's CPU and memory; and only when you look closer, what caused it. Where they differ from the page is in how they show it, and each option follows one of their ways. All five show the same made-up twelve minutes, which say nothing about the app's real code: you typed in Parse fractions in recipes while Review pantry for issues worked in the background, and each time its reply grew, the page drew its hidden conversation again, which held up some of your keys. Their details are the page's own sections, as they are now.",
  research: [
    {
      name: 'Chrome DevTools',
      what: "The Performance panel opens on Live metrics: three figures for the page, among them INP, how long a click or a key takes to show, each rated good, needs improvement or bad, over a table of interactions that splits each one's time into input delay, processing time and presentation delay. A recorded trace lists its insights, the failing ones first and the passed ones folded away, and marks each task over 50 ms with a red triangle, the part past 50 ms shaded red.",
      url: 'https://developer.chrome.com/docs/devtools/performance/reference',
    },
    {
      name: 'PageSpeed Insights',
      what: 'Says first whether the page passes, then gives each Core Web Vital at its 75th percentile, over a bar of how many visits were good, needed improvement or were poor. INP is good up to 200 ms and poor past 500 ms.',
      url: 'https://developers.google.com/speed/docs/insights/v5/about',
    },
    {
      name: 'Lighthouse',
      what: "One score out of 100 in a coloured ring, red up to 49, orange up to 89 and green from 90, made from a few figures by weight, then what to fix, which doesn't count towards the score.",
      url: 'https://developer.chrome.com/docs/lighthouse/performance/performance-scoring',
    },
    {
      name: 'Sentry',
      what: "A Performance Score out of 100 in a ring whose parts are the web vitals by weight, and pages ranked by opportunity: how much the whole score would rise if that page scored 100, so a busy page that's a little slow comes before a quiet one that's very slow.",
      url: 'https://docs.sentry.io/product/insights/frontend/web-vitals/',
    },
    {
      name: 'Xcode Organizer',
      what: "Apple rates an app by its hang rate, the seconds an hour it doesn't answer, counting each stall over 250 ms, and by its hitch rate, the milliseconds of stutter in each second of scrolling. Each is a bar chart over the app's recent versions, for a typical user and for the slowest 10%.",
      url: 'https://developer.apple.com/documentation/xcode/analyzing-responsiveness-issues-in-your-shipping-app',
    },
    {
      name: 'Android vitals',
      what: 'Counts each frame that takes over 16 ms as slow and each over 700 ms as frozen, and reports both in Play Console.',
      url: 'https://developer.android.com/google/play/vitals/render',
    },
    {
      name: "Android's Profile GPU Rendering",
      what: 'Draws a bar over the app for each frame as you use it, split by colour into the stages that took its time: input handling, animations, measuring, drawing and more.',
      url: 'https://developer.android.com/topic/performance/rendering/profile-gpu',
    },
    {
      name: "VS Code's Process Explorer",
      what: "Help, Open Process Explorer shows VS Code's processes as a tree, with each one's CPU (%), Memory (MB) and PID, updated as you watch.",
      url: 'https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/processExplorer/browser/processExplorerControl.ts',
    },
    {
      name: "VS Code's Running Extensions",
      what: 'Lists each extension with how long it took to start and what started it, marks one Unresponsive when it froze the extension host, and records a profile of them on request.',
      url: 'https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/extensions/browser/abstractRuntimeExtensionsEditor.ts',
    },
    {
      name: 'JetBrains IDEs',
      what: "Activity Monitor, under Help, Diagnostic Tools, lists the IDE's subsystems and plugins by the CPU each takes now.",
      url: 'https://www.jetbrains.com/help/idea/activity-monitor.html',
    },
    {
      name: 'Windows Task Manager',
      what: 'Processes is a table of apps with columns for CPU, memory, disk and network, each cell shaded from pale yellow towards red the busier it is, so the heavy ones stand out without sorting. Performance has a graph for each.',
      url: 'https://blogs.windows.com/windowsexperience/2013/06/06/windows-8-task-manager-in-depth/',
    },
    {
      name: 'Activity Monitor',
      what: "A tab each for CPU, Memory, Energy, Disk and Network, each a table of processes over figures for the whole Mac at the foot. On Memory, that's a Memory Pressure graph beside Physical Memory, Memory Used, Cached Files and Swap Used.",
      url: 'https://support.apple.com/guide/activity-monitor/view-memory-usage-actmntr1004/mac',
    },
    {
      name: 'React DevTools Profiler',
      what: 'A bar for each commit, its height and colour its time, so the slow ones stand out; picking one shows a flame graph or a ranked list of the components that rendered in it.',
      url: 'https://legacy.reactjs.org/blog/2018/09/10/introducing-the-react-profiler.html',
    },
    {
      name: 'CapFrameX',
      what: "For games: the average frames a second beside the 1% and 0.1% lows, the rate of the slowest frames, over a graph of every frame's time, where each spike is a stutter. The gap between the average and the lows is the stutter you feel.",
      url: 'https://github.com/CXWorld/CapFrameX',
    },
    {
      name: 'stats.js',
      what: 'A small box in a corner of the page with frames a second, milliseconds a frame or memory, each a figure over a running graph; a click switches between them.',
      url: 'https://github.com/mrdoob/stats.js',
    },
    {
      name: 'React Scan',
      what: 'Outlines each component on the page as it renders, with a toolbar in the corner that shows frames a second and how many slowdowns it has seen.',
      url: 'https://github.com/aidenybai/react-scan',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'A verdict and four figures',
      summary:
        "The page opens on a line that says how the app is doing, over four tiles, Typing, Smoothness, Main process, and CPU and memory, each a figure rated Fine, Worth a look or A problem, with a scale that shows where it falls. Pick a tile for its details under the tiles: today's sections, as they are. How the app runs is one line at the foot, with what costs speed marked.",
      Demo: VitalsDemo,
      pros: [
        'Says whether anything is wrong, and where, at a glance.',
        'Every figure is rated in the same three words, against the thresholds the page uses now.',
        "Keeps today's sections whole as the details, so nothing is lost.",
      ],
      cons: [
        "Four figures can miss a cause that spans them, such as keys held up by another chat's renders.",
        'A figure that is fine over twelve minutes can hide a slow spell, as Smoothness does here.',
      ],
      basis: "Chrome DevTools' Live metrics, PageSpeed Insights, Lighthouse and Xcode Organizer",
    },
    {
      letter: 'B',
      name: "What's slowing it down",
      summary:
        'The page works out the likely causes from its figures and lists them, the worst first, each in plain words with the figures that show it, what it costs and what to do. Show the figures opens the sections behind each one. What is fine is folded into one line at the foot.',
      Demo: FindingsDemo,
      pros: [
        'Answers the question you open the page with: why is it slow?',
        'Joins figures that sit in different sections today, such as slow keys, the frames they waited on and the chat that rendered meanwhile.',
        'Short when all is well.',
      ],
      cons: [
        'It finds only what it has a rule for: anything new shows only in the figures.',
        'Each rule is code to write and keep right, and a wrong one points you the wrong way.',
      ],
      basis: "Lighthouse's and Chrome DevTools' insights, Sentry's opportunities and VS Code's Unresponsive mark",
    },
    {
      letter: 'C',
      name: 'Tabs, as a task manager has them',
      summary:
        "Today's sections as they are, sorted under three tabs across the top, each over one stretch of time: Responsiveness, what you felt since Clear (typing, slow frames and React renders); Processes, what the app uses, live over the last two minutes; and Setup, how it runs, now. A tab with something worth a look has its mark.",
      Demo: TabsDemo,
      pros: [
        'The smallest change: the sections stay as they are.',
        'Each tab is short, and its figures cover the same stretch of time.',
        "Room for more, such as claude's own processes, without a longer page.",
      ],
      cons: [
        'Still no answer at the top: you read the figures to find the cause.',
        'A cause and what it did can sit on different tabs, such as a slow key and the CPU at the time.',
      ],
      basis: "Windows Task Manager, Activity Monitor, VS Code's Process Explorer and JetBrains' Activity Monitor",
    },
    {
      letter: 'D',
      name: 'A timeline',
      summary:
        "One chart of the time since Clear: a bar for the slowest key in each 10 seconds, split into waiting, handling and drawing, with lines at 50 and 100 ms, and under it when another chat worked, the slow frames and the app's CPU. Pick a bar to see that key: what rendered while it waited and the code that ran. The other sections fold away under the chart.",
      Demo: TimelineDemo,
      pros: [
        'Shows when it was slow and what else happened then, so a cause lines up with what it did.',
        'One picture of the whole stretch, where a total would smooth a slow spell away.',
      ],
      cons: [
        'A chart to read, not an answer.',
        'Needs the page to record more: when each chat worked, and the CPU since Clear rather than over two minutes.',
        'The most new code of the five.',
      ],
      basis: "Chrome DevTools' Performance panel, Android's Profile GPU Rendering, React DevTools' Profiler and CapFrameX",
    },
    {
      letter: 'E',
      name: 'A live overlay, beside any of the above',
      summary:
        "A small panel over the chat, in its corner, that times each key as you type: the latest large, the last forty as bars coloured from quick to slow, and the slowest 1 in 20. It's turned on from the page and stays until its ✕. Type in the demo's box, with Another chat is working on and off.",
      Demo: OverlayDemo,
      pros: [
        'You see lag where and when it happens, without leaving the chat to look.',
        'Goes with any of A to D, which stay the page.',
      ],
      cons: ['Covers a corner of the chat while it is on.', 'One more thing to turn on and off, and to build.'],
      basis: "stats.js, React Scan's toolbar, Android's Profile GPU Rendering and games' frame-time overlays",
    },
  ],
  recommendation:
    "A, and E after it. A answers what you open the page to find out, whether anything is wrong and where, in one line and four tiles, as Chrome, PageSpeed Insights and Xcode lead, and keeps every section as it is now for the details, so nothing is lost. Its line can grow into B's findings a rule at a time, once the page has shown which causes keep coming up. E fixes what no layout of the page can: the page takes the chat's place, so today you can't watch your keys while you type.",
  wide: true,
};
