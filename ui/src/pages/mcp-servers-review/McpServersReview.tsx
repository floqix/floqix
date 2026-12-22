import type { Review } from '@/lib/interfaces/Review';
import { OneListDemo } from './components/OneListDemo';
import { SectionsDemo } from './components/SectionsDemo';
import { TabbedDemo } from './components/TabbedDemo';

// How the Skills page shows MCP servers beside the skills, with the system MCP servers
// that come with Floqix.
export const review: Review = {
  title: 'MCP servers on the Skills page',
  intro:
    "Besides skills, Claude Code gives Claude MCP servers: programs and web services that each give Claude tools, such as GitHub's or a browser's. The Skills page lists only skills today. Each option lists MCP servers there too: yours, which Claude Code reads from your settings, a project's .mcp.json and your claude.ai account; and the ones that come with Floqix, its system MCP servers, such as floqix, which gives Claude the tool to show what it made in the chat's side panel. As system skills are, they're folded away under a quiet line until you ask for them. The rows and the details are the same in every option, and only where the servers go differs: a server's row says how many tools it gives Claude, or what stops it, and its details list its tools and say how it runs. Click a row for its details, unfold the system lines and try the search. The servers are made up, and Add, Sign in, Try again and Remove do nothing here.",
  research: [],
  options: [
    {
      letter: 'A',
      name: 'Tabs across the top',
      summary:
        "Two tabs under the title, Skills and MCP servers, drawn as the Add a host popup draws its two. Each tab is the page as it is today for its kind: its own line under the title, search and Add, yours first, and what comes with Floqix folded away at the end. While a server needs you to sign in or can't connect, an amber dot on its tab says so.",
      Demo: TopTabsDemo,
      pros: [
        'Skills keep the page they have today, and MCP servers get one just like it.',
        'Each kind has its own Add, which works its own way: skills from a folder, a server from a command or an address.',
        'The tabs say at a glance that MCP servers are here too.',
      ],
      cons: [
        'One kind at a time: the dot says a server needs a look, but not which, until you open its tab.',
        'The search finds only what the open tab lists.',
        'Skills over a Skills tab says the same word twice.',
      ],
    },
    {
      letter: 'B',
      name: 'A section for each',
      summary:
        'One page with a section for each kind, Skills and then MCP servers, each with its own Add at its heading, and what comes with Floqix folded away at the end of each. One search, at the title, finds both, and a section it finds nothing in goes.',
      Demo: SectionsDemo,
      pros: [
        'Everything Claude can use is on one page, with no click to get to it.',
        "A server that can't connect, or needs you to sign in, shows whenever you open the page.",
        'One search finds both kinds.',
        'Each section works as the page does today, folded system line and all.',
      ],
      cons: [
        "With many skills, the servers start far down the page, out of sight until you scroll.",
        'Two folded lines, one at the end of each section.',
        'Skills over a Skills section says the same word twice.',
      ],
    },
    {
      letter: 'C',
      name: 'One list, with a filter',
      summary:
        'One list of both, by name, each row marked with its kind, and All, Skills and MCP servers over it to narrow it to one, with how many of each you have. What comes with Floqix, skills and servers alike, folds away under one line, and one Add opens a menu of what to add.',
      Demo: OneListDemo,
      pros: [
        'One list of everything Claude can use, as Claude sees it: things it reaches for when it needs them.',
        'One line for what comes with Floqix, rather than one for each kind.',
        'The filter narrows it to a kind in a click.',
      ],
      cons: [
        'Every row needs a mark to say which kind it is, and the eye has to sort them.',
        'A skill and a server work differently, one loaded and one connected, and the list blurs that.',
        'Add takes two clicks, through its menu.',
      ],
    },
    {
      letter: 'D',
      name: 'Tabs down the left, as in Settings',
      summary:
        "The kinds as tabs down the page's left, as Settings lists its tabs, with the open one's list beside them, each the page as it is today for its kind, with the same amber dot, as in A. Other kinds Claude Code has, such as subagents and hooks, would each be a row more.",
      Demo: SideTabsDemo,
      pros: [
        'Laid out as Settings is, which you picked from a design review.',
        'Room for more kinds later, such as subagents and hooks, a row each.',
        'Skills keep the page they have today, and MCP servers get one just like it, as in A.',
      ],
      cons: [
        "The tabs take 150px from the list, which gets narrow while a row's details are open.",
        'One kind at a time, as in A.',
        'Two tabs make a short column for the room it takes.',
      ],
    },
  ],
  recommendation:
    "B, a section for each. You asked for MCP servers along with the skills, and B shows both at once: a server that can't connect, or needs you to sign in, is there when you open the page rather than behind a tab, and one search finds either kind. Each section is the page you have today, with its own Add and its folded system line, so nothing about skills changes. If the servers end up far down under many skills, a section's heading could fold its list away, as the sidebar's headings do. And if the page later takes more of what Claude Code has, such as subagents and hooks, D's tabs down the left are the way to grow it.",
  wide: true,
};

// Option A's demo: the tabs across the top of the list.
function TopTabsDemo() {
  return <TabbedDemo tabsAt="top" />;
}

// Option D's demo: the tabs down the page's left.
function SideTabsDemo() {
  return <TabbedDemo tabsAt="left" />;
}
