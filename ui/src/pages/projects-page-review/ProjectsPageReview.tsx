import type { Review } from '@/lib/interfaces/Review';
import { NeedsYouDemo } from './components/NeedsYouDemo';
import { PinsDemo } from './components/PinsDemo';
import { ProjectPagesDemo } from './components/ProjectPagesDemo';
import { TableDemo } from './components/TableDemo';

// How a page shows every project, as the Hosts page shows every host, and how you get to it from
// a sidebar that lists the projects already.
export const review: Review = {
  title: 'A page of every project',
  wide: true,
  intro:
    "The sidebar already lists every project with its sessions, so a page of them has to do what the sidebar can't: find one project among many, show which ones need you, and show one whole, with its sessions, tasks and settings together. The second question is how you get there, as the sidebar says Projects already: the chips over each demo try four ways in, and a pick changes all four demos. The projects are made up. Whichever you pick goes behind a switch of its own in Settings' In development tab, off until you turn it on. Cards aren't here, as you turned them down for Hosts.",
  research: [
    {
      name: 'This app',
      what: 'Two of its pages are a table already, both your picks: on Hosts, a click on a name opens a panel beside the table, and on Tasks, a click on a row opens a page in its place. Options A and B are those two.',
    },
    {
      name: 'ChatGPT desktop',
      what: "The closest match: a sidebar of projects with their chats, Codex's among them, and a Projects view as well, where you search the projects and pin the ones to keep near the sidebar's top.",
      url: 'https://learn.chatgpt.com/docs/projects',
    },
    {
      name: 'Codex users, on finding one',
      what: 'With many projects, “the left menu is cluttered and it’s hard to find the right one”, and pins need “constant management”.',
      url: 'https://community.openai.com/t/codex-quick-way-to-search-projects/1392034',
    },
    {
      name: 'Codex users, on order',
      what: 'Ask for the latest active first, as a list in the order projects were created hides the old ones they still use. Our sidebar goes by the order you added them too.',
      url: 'https://community.openai.com/t/codex-desktop-sort-projects-by-last-chat-activity-add-sort-control/1410776',
    },
    {
      name: 'Antigravity users',
      what: 'Miss one list of what waits for them: “I have to manually dig through different project folders to find the specific chats that require my attention.”',
      url: 'https://discuss.ai.google.dev/t/feature-request-cross-project-action-required-inbox-quick-access-list/169962',
    },
    {
      name: 'VS Code',
      what: 'Groups its agent sessions by workspace, or in an Inbox, to “triage what needs your attention next”.',
      url: 'https://code.visualstudio.com/docs/agents/run/agents-window',
    },
    {
      name: 'Unity Hub',
      what: 'A table of the projects on your machine, which you search by name or path and sort by any column, such as how long ago each was last modified.',
      url: 'https://docs.unity.com/en-us/hub/projects-window-reference',
    },
    {
      name: 'Linear',
      what: 'A click on a project opens a page of its own, with an Overview and an Issues tab. The sidebar has the ones you mark as favorites.',
      url: 'https://linear.app/docs/projects',
    },
    {
      name: 'Sentry',
      what: 'A page of projects too: a star moves one to the top, and a click opens its own page.',
      url: 'https://docs.sentry.io/product/projects/',
    },
    {
      name: 'Notion',
      what: 'A button beside each section of the sidebar opens all of that section in its Library.',
      url: 'https://www.notion.com/help/navigate-with-the-sidebar',
    },
    {
      name: 'Todoist',
      what: "On the web, My Projects is a heading in the sidebar that you can also click, for a list that has the archived ones too.",
      url: 'https://www.todoist.com/help/todoist/features/introduction-to-projects-TLTjNftLM',
    },
    {
      name: 'NN/g on split menus',
      what: 'People don’t “expect menu labels to do two different things”, though in an application they learn it. It prefers a link to the whole page inside the list.',
      url: 'https://www.nngroup.com/articles/split-buttons-navigation/',
    },
    {
      name: 'NN/g on duplicate links',
      what: 'Two links to one place, both in view, are a sign that “you may have too much redundancy”. So a second Projects in the sidebar needs a name that says what it adds.',
      url: 'https://www.nngroup.com/articles/duplicate-links/',
    },
    {
      name: 'W3C',
      what: 'Its example of a menu whose headings are links too gives each “an associated disclosure button”, so a keyboard reaches both the page and the list.',
      url: 'https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation-hybrid/',
    },
    {
      name: 'Apple',
      what: 'Asks for “no more than two levels of hierarchy in a sidebar”. Projects and their sessions are two, so their tasks and settings have to go somewhere else.',
      url: 'https://developer.apple.com/design/human-interface-guidelines/sidebars',
    },
    {
      name: 'NN/g on tables',
      what: 'To look at one row, a panel beside the table shows all of it and leaves the other rows in view. Rows that unfold in place tend to be left open, and clutter the list.',
      url: 'https://www.nngroup.com/articles/data-tables/',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'A table, with a panel for one project',
      summary:
        'Your idea: the Hosts page, with projects. A row to each, the latest active first, with its sessions counted by what Claude is doing in them. A click on a project opens a panel beside the table with its sessions, open tasks and settings.',
      Demo: TableDemo,
      pros: [
        "Works as Hosts does, so there's nothing new to learn, and most of its parts are built.",
        'You go from project to project without leaving the list, as each click changes what the panel shows.',
        'One column compares them all: click Sessions, and what needs you comes first.',
      ],
      cons: [
        'Which sessions a project has takes a click, as the table only counts them.',
        "The panel is 340 to 640px wide, too narrow for a board of a project's sessions, if we want one later.",
        'In a narrow window, the panel covers the table.',
      ],
      basis: "Floqix's Hosts page and Unity Hub",
    },
    {
      letter: 'B',
      name: 'A table, with a page for each project',
      summary:
        'The same table, but a click on a project opens a page of its own in its place, as a click on a task does, with tabs for its sessions, tasks and settings. Projects, at its top left, goes back.',
      Demo: ProjectPagesDemo,
      pros: [
        "The most room to grow: a project's skills, its files or a board of its sessions would each be another tab.",
        'You change its settings on the page, with no dialog and nothing to save.',
        'Works as Tasks does.',
      ],
      cons: [
        'You lose sight of the other projects, so going through several is back and forth.',
        "The most to build, and until there's more to show, a page with three sessions on it looks bare.",
      ],
      basis: "Linear, Sentry and Floqix's Tasks page",
    },
    {
      letter: 'C',
      name: 'What needs you first',
      summary:
        'The projects in three groups: those with something for you, those where Claude is working, and the rest. Each has its sessions under it, so you go straight to the one that waits, and those with nothing new are a line each.',
      Demo: NeedsYouDemo,
      pros: [
        'Answers what you come back to the app with: what waits for me, in any project?',
        'Every session is one click away, with what Claude is doing in it in words.',
      ],
      cons: [
        'The closest to the sidebar: the same projects and sessions in another order, so it adds the most to the confusion you mentioned.',
        'Projects move between the groups as Claude works, so none has a place you can learn.',
        "A project's tasks and settings have no place on it.",
      ],
      basis: "VS Code's Inbox, and what Antigravity's users ask for",
    },
    {
      letter: 'D',
      name: 'A list that picks what the sidebar shows',
      summary:
        'The smallest page: a line to each project, with a pin. The sidebar keeps the pinned ones, and any where Claude is working or something waits for you, and the rest are only here. A click on a project opens its latest session.',
      Demo: PinsDemo,
      pros: [
        'Ends the overlap: the sidebar has the few you use, and the page has them all.',
        'The sidebar stays short, however many projects you have.',
      ],
      cons: [
        "Changes the sidebar you use now, as projects you haven't pinned leave it.",
        "Pins need looking after, which Codex's users complain of.",
        'Shows little more of a project than its name, so its tasks and settings are no nearer.',
      ],
      basis: "ChatGPT's desktop app and Linear's favorites",
    },
  ],
  recommendation:
    "A, with All projects as a row over Tasks. It's the page you described, it matches Hosts, and its Sessions column does most of what C is for: one click has what needs you come first. The panel is where a project's tasks and settings finally sit beside its sessions, and if it gets too small for them, a project can open B's page later without undoing any of this. The row stays in view however long the list of projects is, comes right where the list ends, and changes nothing about the headings you fold now. D's pins are how I'd end the overlap for good, but they change your sidebar, so I'd add them to A once you've used the page for a while, and only if you want them.",
};
