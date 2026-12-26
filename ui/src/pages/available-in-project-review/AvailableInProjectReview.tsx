import type { Review } from '@/lib/interfaces/Review';
import { DescriptionDemo } from './components/description-demo/DescriptionDemo';
import { NamesDemo } from './components/names-demo/NamesDemo';
import { PanelDemo } from './components/panel-demo/PanelDemo';
import { SummaryDemo } from './components/summary-demo/SummaryDemo';

// How a task's page shows which skills, MCP servers and plugins Claude will have in the
// project picked for it: how many, on a line beside the project (A), their names under it
// (B), all about them in a side panel (C), or with the skills the description names (D).
export const review: Review = {
  title: 'Which skills, MCP servers and plugins Claude will have on a task',
  intro:
    'You’ve picked the project a task is for. Which skills, MCP servers and plugins will Claude have there, what are they called, and is any of them not working? Today the page says none of this until you type /, which lists the skills alone. Every option puts first what the project itself adds, as that’s what changes with the project, and folds away what every project has. New task’s page and a task’s own page would both have it, as they’re the same editor. The app already starts claude in the project’s folder to fill the / menu, so it can ask that claude for the rest. On the local machine, the names took about a second, and the MCP servers about another to connect, and the last answer would show at once. Containers and SSH hosts would work the same way, but I haven’t timed one. What’s built into Claude Code or comes with Floqix is left out, as it’s the same everywhere.',
  wide: true,
  research: [
    {
      name: 'Floqix',
      what: 'The Skills page lists skills, MCP servers and plugins under a tab each, and folds away the ones that come with the app. It has each project’s own skills, but not a project’s own MCP servers or plugins, so nothing in the app shows those yet.',
    },
    {
      name: 'VS Code',
      what: 'Its Agent Customizations editor lists skills, MCP servers, plugins and the rest by kind, for the session you’ve selected rather than for all of them together.',
      url: 'https://code.visualstudio.com/docs/agent-customization/overview',
    },
    {
      name: 'Gemini CLI',
      what: 'Sums up its context files and MCP servers on a line over the text box, on by default, with a setting that hides it. That’s A.',
      url: 'https://geminicli.com/docs/reference/configuration/',
    },
    {
      name: 'Conductor',
      what: 'Keeps the state of each MCP server behind a button beside the model picker. Before a session starts, it goes by what it finds in the workspace’s configuration, which is what a task that hasn’t started needs too.',
      url: 'https://www.conductor.build/docs/reference/mcp',
    },
    {
      name: 'GitHub Copilot CLI',
      what: 'Lists the skills, MCP servers and plugins it loaded once you type /env. You only find out if you think to ask.',
      url: 'https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-command-reference',
    },
    {
      name: 'Cursor’s forum',
      what: 'With several folders open, people saw “Connected 2” over their own MCP servers alone, while their projects’ were left out, and one found out from the agent that a project’s server wasn’t there. So say which project it’s about, what the project adds, and why something is missing.',
      url: 'https://forum.cursor.com/t/new-customize-area-broken-for-workspace-level-mcps/167625',
    },
    {
      name: 'Notion',
      what: 'A page’s properties go in a group under its title, or in a details panel at its right that opens and closes. Those are B and C.',
      url: 'https://www.notion.com/help/layouts',
    },
    {
      name: 'GitHub topics',
      what: 'Under the topics you’ve added, it suggests others, and a click adds one. That’s D.',
      url: 'https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/classifying-your-repository-with-topics',
    },
    {
      name: 'GitHub Codespaces',
      what: 'The page that creates a codespace with options lists the secrets the repository recommends, so you see what’s missing before you start rather than after.',
      url: 'https://docs.github.com/en/codespaces/setting-up-your-project-for-codespaces/configuring-dev-containers/specifying-recommended-secrets-for-a-repository',
    },
    {
      name: 'GOV.UK',
      what: 'Its guide to folded details says not to hide what most people need, and that some avoid clicking to see more. That speaks for names over a count.',
      url: 'https://design-system.service.gov.uk/components/details/',
    },
    {
      name: 'Nielsen Norman Group',
      what: 'An icon needs a label that always shows, so no option is a row of icons with numbers.',
      url: 'https://www.nngroup.com/articles/icon-usability/',
    },
    {
      name: 'Carbon',
      what: 'IBM’s design system has a group show its worst state, and says to keep to plain text where there’s nothing to do. So only a server that failed or needs you to sign in has an icon.',
      url: 'https://www.carbondesignsystem.com/building-blocks/core/patterns/status-indicators',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'How many, beside the project',
      summary: 'A line beside the project says how many of each it adds, and whether a server needs a look. Click it for the names, and what each is for.',
      Demo: SummaryDemo,
      pros: ['The smallest change: nothing else on the page moves.', 'It’s where you’ve just picked the project.', 'The list has room to say what each is for.'],
      cons: ['It says how many, not which, until you open it.', 'The list closes as you go back to writing.'],
      basis: 'Gemini CLI’s line over its text box, and Conductor’s MCP servers behind a button.',
    },
    {
      letter: 'B',
      name: 'Their names, under the project',
      summary: 'The same line, unfolded: a row each of the skills, MCP servers and plugins the project adds, by name. Click a name for what it is, or the line to fold them away, which the app would remember.',
      Demo: NamesDemo,
      pros: [
        'You see which, without a click, as you pick the project.',
        'A server that failed says so on its own name.',
        'The names stay there while you write.',
        'Folded, it’s A’s line, so you choose how much room it takes.',
      ],
      cons: [
        'The description starts about four rows lower, and moves when you pick another project.',
        'A name doesn’t say what a skill does until you click it.',
        'Skills are on the page twice: those Claude has at the top, and those you’ve named at the foot.',
      ],
      basis: 'Notion’s properties under a page’s title, and VS Code’s customizations by kind.',
    },
    {
      letter: 'C',
      name: 'Everything, in a side panel',
      summary: 'A panel beside the task lists it all, with what each is for and a search. It stays open as you write, until you close it.',
      Demo: PanelDemo,
      pros: ['It says the most, with nothing to open.', 'It has room for dozens of skills, and finds one by what it does.', 'It works as the app’s other side panels do.'],
      cons: [
        'It takes width from the description, and in a narrow window covers it.',
        'Closed, it only says when a server needs a look.',
        'It’s the most to build, and a task’s page already has Saved and Start in the bar its button goes in.',
      ],
      basis: 'Notion’s details panel, and Floqix’s own Skills page.',
    },
    {
      letter: 'D',
      name: 'With the skills you’ve named, under the description',
      summary: 'The list of named skills grows: after them come the others the project adds, each with a + that names it, and under them its MCP servers and plugins.',
      Demo: DescriptionDemo,
      pros: ['One place for skills, named or not.', 'It’s the quickest way to name one.', 'The top of the page stays as it is.'],
      cons: [
        'It’s far from the project, so picking one changes something you may not be looking at.',
        'Under a long description, it’s out of sight until you scroll.',
        'Skills you’ve named and skills you could name sit side by side.',
      ],
      basis: 'GitHub’s suggested topics.',
    },
  ],
  recommendation:
    'B. It answers the question as you pick the project, with no click: which skills, MCP servers and plugins, and which of them isn’t working. If the rows are too much on some days, one click folds them into A’s line, and they stay folded. Pick A if you’d rather keep the page as it is and look only now and then, D if naming skills matters more to you than seeing servers and plugins, and C if your projects have dozens. I left out how many each project adds in the project menu itself, to compare them before you pick, as the app would have to start claude in every project each time the menu opens.',
};
