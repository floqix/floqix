import type { Review } from '@/lib/interfaces/Review';
import { CardsDemo } from './components/CardsDemo';
import { RoomDemo } from './components/RoomDemo';
import { SessionsDemo } from './components/SessionsDemo';
import { TableDemo } from './components/TableDemo';

// How a page shows every host, as the Tasks page shows every task.
export const review: Review = {
  title: 'A page of every host',
  intro:
    "Hosts are only in the sidebar today, as a row that's there while one is offline or has no projects, and as a badge on its projects. A page of them has three questions to answer: can Claude work there now, what is it doing there, and is there room for more? Most people will have one to ten: the local machine, a few containers, a few SSH hosts. Every option has the same demo hosts, one offline, one where Claude is signed out and one nearly full. The app doesn't measure CPU and memory on a host yet, so A and B can be seen without them, C does without them, and D can't be built until it does.",
  research: [
    {
      name: 'Portainer',
      what: 'Its Home has a card for each environment, with an Up or Down badge, a count of containers, and CPU and memory usage, under a header that counts the healthy ones. You filter by group, platform and health.',
      url: 'https://docs.portainer.io/user/home',
    },
    {
      name: 'GitHub Actions',
      what: 'Lists self-hosted runners by name, labels and status. The status says both whether the machine can be reached and whether it\'s busy, in one word: Idle, Active or Offline.',
      url: 'https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/monitor-and-troubleshoot',
    },
    {
      name: 'Tailscale',
      what: "Filters its Machines page by whether each is connected or when it was last seen, and keeps what stops a machine from being used, such as Expired or Needs approval, apart from whether it's connected.",
      url: 'https://tailscale.com/kb/1176/filter-devices/',
    },
    {
      name: 'VS Code',
      what: 'The Remote Explorer lists SSH hosts, and each one expands to the folders you open on it.',
      url: 'https://code.visualstudio.com/docs/remote/ssh',
    },
    {
      name: 'Proxmox',
      what: 'A tree at the left groups everything by the node it runs on. Picking a node or a guest shows it in the panel beside the tree.',
      url: 'https://pve.proxmox.com/wiki/Graphical_User_Interface',
    },
    {
      name: 'Zed',
      what: 'Has no page: its Remote Projects dialog connects to servers, each with its projects, and gives a server a nickname to tell it from the others.',
      url: 'https://zed.dev/docs/remote-development',
    },
    {
      name: 'NN/g on tables',
      what: 'Tables serve finding a record, comparing, looking at one row and acting on it. To look at one row, it advises a panel beside the table that leaves the rest in use, over a dialog.',
      url: 'https://www.nngroup.com/articles/data-tables/',
    },
    {
      name: 'NN/g on cards',
      what: 'Cards suit browsing a mix of different things. They are "less scannable than lists" and a poor choice for comparing, and for things all of one kind it suggests a plain list.',
      url: 'https://www.nngroup.com/articles/cards-component/',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'A table, with a panel for one host',
      summary:
        "The Tasks page's table, a row to each host. Status holds the button that puts a problem right, Retry or Sign in, as a task's Status holds Start. Sessions counts them by what the sidebar's indicators say. A click on a name opens a panel beside the table with the host's sessions, projects and usage.",
      Demo: TableDemo,
      pros: [
        "Works as Tasks does, so there's nothing new to learn.",
        'One column answers one question for every host: read down Status for what is broken, or Memory for where there is room.',
        "Can be built now, without CPU and memory, which come as columns later. The panel has a place for whatever else a host comes to have.",
      ],
      cons: ["Which sessions run on a host takes a click.", 'With only the local machine, a table of one row looks bare.'],
      basis: "Floqix's Tasks page, GitHub's runners, and the side panel on Floqix's Skills page",
    },
    {
      letter: 'B',
      name: 'Cards',
      summary: 'A card to each host, with its status, its sessions and its usage all on it, two to a row.',
      Demo: CardsDemo,
      pros: ['Looks best with two to four hosts, and each stands on its own.', 'Has the most room for figures, or a graph later.'],
      cons: [
        'Comparing hosts means jumping from card to card.',
        "Five hosts take about half as much height again as in the table, for the same facts, and the page looks unlike Tasks.",
        'Without CPU and memory, there is little to put on a card.',
      ],
      basis: "Portainer's Home",
    },
    {
      letter: 'C',
      name: 'Sessions under their host',
      summary: 'Each host is a heading, with its status, over the sessions on it, which open with a click.',
      Demo: SessionsDemo,
      pros: ['Shows at a glance what runs where, by name.', 'Needs nothing the app does not know already.'],
      cons: [
        "Repeats much of the sidebar, which lists the same sessions under their projects.",
        'Grows with the sessions rather than the hosts: with thirty, an offline host is far down the page.',
        'Says nothing of room, and has no clear place for it.',
      ],
      basis: "VS Code's Remote Explorer and Proxmox's tree",
    },
    {
      letter: 'D',
      name: 'Lanes of memory',
      summary:
        "Each host's memory is a lane. Its sessions are blocks as wide as what they use, and a click in the room that's left starts another there. This one is an idea of ours: none of the products above does it.",
      Demo: RoomDemo,
      pros: ['The clearest answer to where the next session should go.', 'Shows which session is filling up a host.'],
      cons: [
        'Needs memory measured for each session on a host, which the host server cannot do yet.',
        'A session waiting its turn uses no memory, so it is missing, and a small one has no room for its name.',
        "Lanes are all as wide, so a block on an 8 GB host can't be compared with one on 128 GB.",
      ],
    },
  ],
  recommendation:
    "A. People come to this page to find what's wrong and put it right, then to see where there's room, and a table answers both by reading down a column. It also matches Tasks. I'd build it first with Name, Status and Sessions, which the app knows today, and add CPU and Memory once the host server reports them. C's list of sessions is in A's panel, and D's lane could go there too.",
  wide: true,
};
