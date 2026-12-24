import type { Review } from '@/lib/interfaces/Review';
import { ActivityDemo } from './components/activity-demo/ActivityDemo';
import { IndicatorDemo } from './components/indicator-demo/IndicatorDemo';
import { IndicatorTimeDemo } from './components/indicator-time-demo/IndicatorTimeDemo';
import { OpenButtonDemo } from './components/open-button-demo/OpenButtonDemo';

// How the Tasks page's table shows that a session has picked a task up, in a column whose
// click opens the session.
export const review: Review = {
  title: 'A column for the session that picked a task up',
  intro:
    "The app already knows which session picked each task up, but the Tasks page doesn't show it. Here are four columns that do, each opening the session with a click. In all of them the icons are the sidebar's, and a task that no session has picked up has an empty cell, even one set to In progress by hand, such as T-5. None repeats the session's name, which is the task's. Going back to Tasks finds the table as you left it, where the app now forgets how it was sorted and scrolled. Set a task to To do to watch Claude pick it up. Nothing is saved, and in a wider window each demo has its sidebar too.",
  research: [
    {
      name: 'GitHub',
      what: "An issue lists its agent sessions under its assignees, each as queued, working, waiting for review or completed, and a click on one opens its log. A project's table and board can show each session's status on its item.",
      url: 'https://github.blog/changelog/2026-03-26-agent-activity-in-github-issues-and-projects/',
    },
    {
      name: 'Azure Boards',
      what: 'A card on the board gets only a Copilot icon. The words, In Progress, Ready for Review or Error, are in the work item once you open it.',
      url: 'https://learn.microsoft.com/en-us/azure/devops/boards/github/work-item-integration-github-copilot',
    },
    {
      name: 'Jira',
      what: "Its list of agent sessions groups them by what needs you next: Needs input, Working and Finished. Selecting one opens the work item it's for.",
      url: 'https://support.atlassian.com/jira-software-cloud/docs/view-and-manage-agent-sessions-in-jira/',
    },
    {
      name: 'Linear',
      what: "An agent's session on an issue has a state, such as active, awaiting input, error or complete, and a link that opens it where the agent runs.",
      url: 'https://linear.app/developers/agent-interaction',
    },
    {
      name: 'Cline',
      what: "Each card on its board shows the agent's latest message or tool call, so you can follow it from the board, and a click on the card opens the agent.",
      url: 'https://docs.cline.bot/kanban/core-workflow',
    },
    {
      name: 'Claude Code',
      what: "Its agent view gives each session an icon whose colour and motion say how it stands, a line on what it's doing, and its age.",
      url: 'https://code.claude.com/docs/en/agent-view',
    },
    {
      name: 'Carbon',
      what: "IBM's design system allows a status icon alone, but holds itself to an icon with a label, and warns that more than five or six indicators can overwhelm people.",
      url: 'https://carbondesignsystem.com/patterns/status-indicator-pattern/',
    },
    {
      name: 'Nielsen Norman Group',
      what: "An icon needs a text label beside it, and a label that shows only on hover doesn't count.",
      url: 'https://www.nngroup.com/articles/icon-usability/',
    },
  ],
  options: [
    {
      letter: 'A',
      name: "The sidebar's icon, before the name",
      summary: "The icon that the session has in the sidebar, in a narrow column of its own right before the task's name. Point at it to read what it means.",
      Demo: IndicatorDemo,
      pros: ['The least room: names keep 204 of their 232px, and Created stays.', "It sits where the sidebar has it, so a task and its session look alike in both."],
      cons: [
        "A green check beside a task's name looks like a task that's done. Here it means that Claude's answer is unread.",
        'Nothing says what the icons are, or that a click opens a session, until you point at one.',
        "With no column header, you can't sort by it.",
      ],
      basis: "Azure Boards' icon on a card, and Floqix's own sidebar",
    },
    {
      letter: 'B',
      name: 'The icon and the time, under Session',
      summary: "What the session's row in the sidebar shows, where Created was: the icon, and how long since your last message, which is how long Claude has been at it while it works. Point at it and the time turns into Open.",
      Demo: IndicatorTimeDemo,
      pros: [
        "It says what Status can't: whether Claude is on the task right now, for how long, and whether you've read its answer.",
        "Its header says that the icons are the session's, not the task's.",
        'Sorting by it puts the sessions that wait on you first.',
      ],
      cons: [
        "It takes Created's place, as the table has no room left: the day shows when you point at the ID instead. With both, names would get 160px, which truncates most of them.",
        "It doesn't say what Claude is doing, only that it's at work.",
      ],
      basis: "Claude Code's agent view, the status in GitHub's project tables, and Jira's order, what needs you first",
    },
    {
      letter: 'C',
      name: 'What Claude is doing, in words',
      summary: 'The icon, then the step Claude is on, such as Editing parser.ts, what it asks of you, or when it answered.',
      Demo: ActivityDemo,
      pros: ['You can follow every session from the table, without opening any.', 'Words need no learning, and they say why a session waits on you.'],
      cons: [
        "The widest, at 148px: even without Created, names get 168px, so most are truncated.",
        'It changes every few seconds for each session at work, which draws the eye from the tasks.',
        "The most to build: the app doesn't keep a session's latest step outside its chat today.",
      ],
      basis: "Cline's board, and Claude Code's agent view",
    },
    {
      letter: 'D',
      name: 'An Open button at the end of the row',
      summary: 'A button that always says Open, with the icon in it, on each row that a session has picked up.',
      Demo: OpenButtonDemo,
      pros: ['Nothing to find: it looks like a button and says what it does.', 'The rows that a session has picked up stand out the most.'],
      cons: [
        'The same word on every such row, in the heaviest thing in the table.',
        "It takes Created's place too, and says less than B does there.",
      ],
      basis: "Linear's link from an issue to the agent's session",
    },
  ],
  recommendation:
    "B. It shows what you asked for, that a session picked the task up, and adds what Status can't say: whether Claude is on it right now, for how long, and whether you've read its answer. It reads the same as the sidebar, it's named, and it can be sorted. What it costs is Created's column. I'd let that go, as the IDs already keep the tasks in the order they were created, but if you want to keep it, take A, or B with shorter names.",
  wide: true,
};
