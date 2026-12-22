import type { Review } from '@/lib/interfaces/Review';
import { OneListDemo } from './components/OneListDemo';
import { SectionsDemo } from './components/SectionsDemo';
import { TabbedDemo } from './components/TabbedDemo';

// How the Skills page shows MCP servers beside the skills, with the system MCP servers
// that come with Floqix.
export const review: Review = {
  title: 'MCP servers on the Skills page',
  intro:
    "Besides skills, Claude Code gives Claude MCP servers: programs and web services that each give Claude tools, such as GitHub's or a browser's. The Skills page lists only skills today. Each option lists MCP servers there too: yours, which Claude Code reads from your settings, a project's .mcp.json and your claude.ai account; and the ones that come with Floqix, its system MCP servers, such as floqix, which gives Claude the tool to show what it made in the chat's side panel. As system skills are, they're folded away under a quiet line until you ask for them. The rows and the details are the same in every option, and only where the servers go differs: a server's row says how many tools it gives Claude, or what stops it, and its details list its tools and say how it runs. Click a row for its details, unfold the system lines and try the search. The servers are made up, and Add, Sign in, Try again and Remove do nothing here. None of the products below folds away what it comes with, as the Skills page folds its system skills: Codex and JetBrains Air mark theirs System or Bundled, Grok Build lists its own beside yours, and Goose lets you turn its built-in servers off. The closest is Claude Code, which collapses the claude.ai connectors you've never signed in to behind a row. Each option keeps the folded line you picked for system skills. Some products, such as Goose and Codex, also let you turn a server off without removing it. These rows leave that out, as a skill's row has no switch either, and it can come later.",
  research: [
    {
      name: 'Claude',
      what: 'One Plugins page replaces the separate Skills, Connectors and Plugins tabs. Each card shows which type it is, and quick filters narrow the list to skills or to connectors.',
      url: 'https://support.claude.com/en/articles/17740565',
    },
    {
      name: 'Claude Code',
      what: '/mcp lists the MCP servers, each with its state, and the tool count next to each connected one. The claude.ai connectors you never signed in to are collapsed behind a Show unused connectors row.',
      url: 'https://code.claude.com/docs/en/mcp',
    },
    {
      name: 'VS Code',
      what: 'Its Agent Customizations editor, Chat: Open Customizations, has a tab for each kind of customization, among them Agent Skills, MCP Servers, Custom Agents, Hooks and Tools.',
      url: 'https://code.visualstudio.com/docs/agent-customization/overview',
    },
    {
      name: 'Devin Desktop',
      what: 'The Customize page in its Agents window has tabs for Plugins, Skills, MCPs, Hooks, Rules and Subagents.',
      url: 'https://docs.devin.ai/desktop/cascade/mcp',
    },
    {
      name: 'Grok Build',
      what: 'The skills that come with it appear alongside the skills you add yourself, rather than apart.',
      url: 'https://docs.grok.com/build/agents-window/skills',
    },
    {
      name: 'Codex',
      what: 'In the ChatGPT desktop app, Skills is a page in the sidebar, where the skills that come with Codex are marked System, beside your Personal ones: bundled with Codex and on by default. MCP servers are elsewhere, under Settings › MCP servers, which shows which are on and which need you to sign in.',
      url: 'https://learn.chatgpt.com/docs/build-skills',
    },
    {
      name: 'Goose',
      what: "Its extensions are MCP servers, on one Extensions page, and the built-in ones, such as Developer, Computer Controller and Memory, can be turned on or off there.",
      url: 'https://goose-docs.ai/docs/getting-started/using-extensions',
    },
    {
      name: 'Zed',
      what: "MCP servers have a page of their own in its settings, under AI, with a dot by each server that turns green while it's active.",
      url: 'https://zed.dev/docs/ai/mcp',
    },
    {
      name: 'JetBrains Air',
      what: 'Skills and MCP servers have separate pages in its settings. Its servers are grouped under Your servers, From plugins and Provisioned by your organization, and the skills that come with it are listed under Bundled skills, each tagged Bundled.',
      url: 'https://www.jetbrains.com/help/air/air-in-ides-extend-agent-capabilities.html',
    },
  ],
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
      basis: "VS Code's Agent Customizations editor and Devin Desktop's Customize page, a tab for each kind, with the tabs drawn as the Add a host popup draws its own",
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
        'With many skills, the servers start far down the page, out of sight until you scroll.',
        'Two folded lines, one at the end of each section.',
        'Skills over a Skills section says the same word twice.',
        'Claude, VS Code and Devin Desktop, which put both kinds on one page, use tabs or one filtered list rather than sections.',
      ],
      basis: 'JetBrains Air, which heads the groups on its pages, such as Your servers and Bundled skills, and the sections of the Settings and Performance pages',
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
      basis: "Claude's Plugins page, one list of skills, connectors and plugins, each card showing its type, with quick filters",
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
      basis: 'The Settings page, and the settings of Zed and JetBrains Air, where MCP servers and skills each have a page of their own',
    },
  ],
  recommendation:
    "A, tabs across the top. It's how VS Code and Devin Desktop put skills and MCP servers on one page, and it keeps each kind's page as you have it today: its own search, its own Add, which works differently for each, and its system line folded away at the end. However many skills you add, the servers are a click away, and the amber dot keeps one that needs a look from hiding behind its tab. If you'd rather see both at once, B does that, at the cost of a longer page. And if the page later takes much more of what Claude Code has, such as subagents, hooks and plugins, D's tabs down the left are the way to grow it, as Settings has them.",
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
