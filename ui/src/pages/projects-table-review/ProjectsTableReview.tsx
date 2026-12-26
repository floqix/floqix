import type { Review } from '@/lib/interfaces/Review';
import { HostColumnDemo } from './components/HostColumnDemo';
import { HostFirstDemo } from './components/HostFirstDemo';
import { LatestSessionDemo } from './components/LatestSessionDemo';
import { OneLineDemo } from './components/OneLineDemo';

// What the Projects page's table shows, starting from option B of the review of the page itself
// (A page of every project, in commit fea51ea2), with the host in a column of its own and nothing
// under the page's heading, as the user asked. What a click on a project opens is left out, as
// they asked too.
export const review: Review = {
  title: 'The table on the Projects page',
  wide: true,
  intro:
    "You took B, the table, with two changes: the host in a column of its own, and no line under the heading. These four start from there. They differ in what a row says besides, and in whether every row names its host or each host is named once. A click on a project only says that it opens, as what it opens is for later. The Host column comes with your first project in a container or on an SSH host, as until then every row would say Local machine: pick Local machine only, over any demo, to see that. In a narrow panel, each table leaves out a column or two, as it would in a narrow window. All projects stays a row over Tasks in the sidebar until you say where you want it. The projects are made up.",
  research: [
    {
      name: 'This app',
      what: 'Hosts has rows of two lines, with an icon for each kind of host and the sessions counted by what Claude is doing in them. Tasks has rows of one line, with a column for each thing. B1 follows the first, and B2 the second.',
    },
    {
      name: 'Primer',
      what: "GitHub's design system backs your Host column: “Don’t use a single column to show multiple pieces of data”, as you can't tell which of them a click on the header sorts by.",
      url: 'https://primer.style/product/components/data-table/guidelines/',
    },
    {
      name: 'Microsoft',
      what: 'Puts the name first, then “other data useful in differentiating the list items”, then what is short, and long text last. So the host comes right after the name.',
      url: 'https://learn.microsoft.com/en-us/windows/win32/uxguide/ctrl-list-views',
    },
    {
      name: 'NN/g',
      what: 'Wants a “human-readable record identifier” in the first column, as people look down it for the one they want. B4 goes against that.',
      url: 'https://www.nngroup.com/articles/data-tables/',
    },
    {
      name: 'Unity Hub',
      what: 'Its projects are rows of a table too: the folder goes with the name, and a column says how long ago each project was last changed. B1 has both.',
      url: 'https://docs.unity.com/en-us/hub/projects-window-reference',
    },
    {
      name: 'JetBrains',
      what: 'Lists remote projects beside the local ones, with an icon on the remote ones “so they are easy to spot”, as the Host column has here.',
      url: 'https://blog.jetbrains.com/platform/2026/10/remote-development-in-2026-3-what-s-new/',
    },
    {
      name: 'VS Code',
      what: "Goes the other way: its Remote Explorer lists the hosts, and you expand one to see the folders you've opened there. B4 is that, with nothing to expand.",
      url: 'https://code.visualstudio.com/docs/remote/ssh',
    },
    {
      name: 'A List Apart',
      what: 'Finds a table with its rows in groups “much easier to scan and refer to” than one long run of rows.',
      url: 'https://alistapart.com/article/web-typography-tables/',
    },
    {
      name: 'GitHub',
      what: "A repository's list of files says the latest commit to each one, by its message, and how long ago it was. B3 does the same with sessions.",
      url: 'https://github.com/electron/electron',
    },
  ],
  options: [
    {
      letter: 'B1',
      name: 'B, with your two changes',
      summary:
        "The table you picked, with Host after Name. Its rows are the Hosts page's: two lines, the same icons and the same counts of what Claude is doing. A click on Host brings each host's projects together.",
      Demo: HostColumnDemo,
      pros: [
        'What you picked, with only what you asked for changed.',
        'Reads as a pair with the Hosts page: that one says what is on each host, and this one where each project is.',
        'The most to sort by: who needs you, where the work is left, or where you were last.',
      ],
      cons: [
        'Says Local machine in most rows, though in grey, so the hosts stand out.',
        'The most columns, so the most to read, and in a narrow window it leaves out two of them: Open tasks, then Last active.',
      ],
      basis: "Floqix's Hosts page and Unity Hub",
    },
    {
      letter: 'B2',
      name: 'One line each, and only where it is',
      summary:
        "Rows as short as the Tasks page's, with the folder in a column of its own too. It says which project it is, where, and when you were last there. What Claude is doing stays in the sidebar, and open tasks on Tasks.",
      Demo: OneLineDemo,
      pros: [
        'The calmest: nothing on the page asks for your attention.',
        'Its rows are shorter, so nearly a third more projects fit before the page scrolls.',
        'Host and Folder, side by side, say all of where a project is, and you can sort by either.',
      ],
      cons: [
        "Doesn't say where Claude is working or waiting for you, so you go to the sidebar for that.",
        'Folder takes a lot of room to say little: it mostly ends in the name you have just read, and in a container it is always /workspace.',
      ],
      basis: "Floqix's Tasks page",
    },
    {
      letter: 'B3',
      name: 'The latest session by name',
      summary:
        'In place of the counts, each row names the session you were last in, after its indicator from the sidebar. A click on it opens its chat, and +2 says the project has two more.',
      Demo: LatestSessionDemo,
      pros: [
        'Reminds you what you were doing in each project, which a count never does.',
        'One click from the page takes you back into that work.',
        "It's never left out: in a narrow window, it goes under the project's name, in place of the folder.",
      ],
      cons: [
        'Says nothing of the other sessions: one of those behind the +2 may be the one that waits for you.',
        'The most to read, as the names are long, and the sidebar has them already.',
      ],
      basis: "GitHub's list of a repository's files",
    },
    {
      letter: 'B4',
      name: 'The host first, and only once',
      summary:
        "The projects are together by host. Host is the first column, and names each host once for all of its projects, with its kind, or that it's offline, with Retry. A click on another column sorts the projects of each host.",
      Demo: HostFirstDemo,
      pros: [
        'You see at a glance what is on each host, and no name repeats.',
        "A host that's offline says so once for everything on it, with what puts it right beside it.",
        'In a narrow window, each host moves over its projects, and leaves its room to the other columns.',
      ],
      cons: [
        'No one order for all of the projects: the one you were in a minute ago may be under a long list of old ones.',
        "The project's name, which is what you look for, comes second.",
        'With most projects on the local machine, it is one long group and a few short ones.',
      ],
      basis: "VS Code's Remote Explorer",
    },
  ],
  recommendation:
    "B1. It's the table you picked, with what you asked for and nothing else, and next to Hosts it needs no learning. A click on Host gives most of what B4 does, without giving up one order for all of the projects, and if you'd like the groups as well, they can be a choice in B1, as Group by is on Tasks. If B1 says more than you want, take B2: it's the same table with less in it. The rows and the columns are separate choices, so you can also mix them, such as B1's columns in B2's shorter rows.",
};
