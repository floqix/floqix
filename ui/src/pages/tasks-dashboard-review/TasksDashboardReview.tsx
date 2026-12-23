import type { Review } from '@/lib/interfaces/Review';
import { BoardDemo } from './components/board-demo/BoardDemo';
import { ListDemo } from './components/list-demo/ListDemo';
import { OverviewDemo } from './components/overview-demo/OverviewDemo';
import { SplitDemo } from './components/split-demo/SplitDemo';

// The Tasks page, a dashboard of every task, which a click on Tasks in the sidebar opens
// in the chat's place, in place of the tasks listed under it: how it lays the tasks out.
export const review: Review = {
  title: 'The Tasks page: a dashboard of every task',
  intro:
    "The sidebar stops listing the tasks under Tasks, as it lists sessions under Sessions and Projects. Tasks becomes a single line under Projects, with no chevron and no +, drawn as the Performance row is, and a click on it replaces the chat with a dashboard of every task. The line stays selected while the dashboard, or a task opened from it, is showing. In every option, the dashboard's top is drawn as the Skills page's: Tasks, how many there are, the Skills page's search, which narrows the tasks to its words, and New task, now the way to make a task. A click on a task opens it, and a task's page gets Tasks at its top left, back to the dashboard. The options differ in how the dashboard lays the tasks out: A lists them under their projects, B puts each project in a column of cards, C opens with a count for each project over a grid of cards, and D keeps a list at its left with the task picked open beside it. In the demos, a task's page is the app's own, nothing is saved, and Start over puts a demo back as it began.",
  research: [
    {
      name: 'Linear',
      what: 'Issues show as a list or as a board, and the display options group them, such as by status or by project; Ctrl+B switches between the two.',
      url: 'https://linear.app/docs/display-options',
    },
    {
      name: "Linear's inbox",
      what: 'The list stays at the left and the issue picked opens beside it, to work through issues without leaving the list, as its triage does too.',
      url: 'https://linear.app/changelog/2021-12-02-workspace-templates',
    },
    {
      name: 'GitHub Projects',
      what: "A project's items show as a table, a board or a roadmap. A board's columns are a field, such as the status, and moving a card to another column changes that field.",
      url: 'https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/changing-the-layout-of-a-view',
    },
    {
      name: 'Trello',
      what: "A board is lists side by side, each a column of cards. Dragging a card to another list moves it on, and a click opens the card's details.",
      url: 'https://trello.com/guide/trello-101',
    },
    {
      name: 'Notion',
      what: "A database shows its pages as a table, a board, a list or a gallery of cards, each a view of the same pages; a dashboard view puts charts and numbers over them.",
      url: 'https://www.notion.com/help/views-filters-and-sorts',
    },
    {
      name: 'Apple Reminders',
      what: 'The sidebar opens with the smart lists, such as Today, Scheduled and All, as tiles, each with how many reminders it holds, over your own lists.',
      url: 'https://support.apple.com/guide/reminders/view-reminder-lists-remnd854fc47/mac',
    },
    {
      name: 'Cline Kanban',
      what: "A board of tasks for coding agents: each card is a task, written as a description, which moves across the board as its agent works on it, and a click opens the agent's work.",
      url: 'https://docs.cline.bot/kanban/core-workflow',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'A list, grouped by project',
      summary:
        "The page lists every task under its project, then No project, each a row with its name and the start of its description, as the Skills page lists skills. Each group says how many it holds, and its + makes a task in it.",
      Demo: ListDemo,
      pros: [
        'The quickest to read: a task a line, so many fit on a screen.',
        "Drawn as the Skills page's list is, so it looks like the app already.",
        "Easy to grow: once Claude works on tasks, the groups could be where each stands, as Linear's list groups by status or by project.",
      ],
      cons: [
        "Only the start of each description shows.",
        'The least like a dashboard: the only counts are each group\'s.',
      ],
      basis: "Linear's list, grouped by project, and the app's own Skills page",
    },
    {
      letter: 'B',
      name: 'A board, a column for each project',
      summary:
        'The page is a board: a column for each project and one for No project, each task a card with up to three lines of its description. Dragging a card into another column moves the task to that project, and a column\'s + makes a task in it.',
      Demo: BoardDemo,
      pros: [
        'The most like a dashboard: every project side by side, with how many tasks each has.',
        'Moving a task to another project is a drag, rather than a trip to its page.',
        "Ready for what comes next: once Claude works on tasks, the columns can be where each stands, such as To do, Working and Done, as Cline's board has them, which is the board of sessions by status the app plans.",
      ],
      cons: [
        'Each project takes a column, so more than three or four scroll sideways.',
        'Cards take more room than rows, so fewer tasks fit on a screen.',
      ],
      basis: "Trello's boards, Linear's board grouped by project, GitHub Projects' board, and Cline's board of tasks for agents",
    },
    {
      letter: 'C',
      name: 'An overview: counts, then cards',
      summary:
        "The page opens with tiles for All tasks and each project, each with how many tasks it holds, and under them the tasks as cards, each with its description and its project. A click on a tile shows only its tasks, and the first card, New task, makes one in the tile's project.",
      Demo: OverviewDemo,
      pros: [
        "Counts at a glance, as a dashboard's tiles give them, and a click narrows to one project.",
        'Cards show more of each description than rows do.',
        'Room for more figures later, such as how many tasks Claude has done.',
      ],
      cons: [
        'The tiles take room from the tasks, with only counts in them for now.',
        'With many projects, the row of tiles fills up.',
      ],
      basis: "Apple Reminders' smart lists, each a tile with its count, and Notion's gallery and dashboard views",
    },
    {
      letter: 'D',
      name: 'A list, with the task beside it',
      summary:
        "The page has the tasks in a list at its left and the one picked beside it, on its own page, where you change it as you type. A task opens there from the list, or as New task makes it, so you never leave the dashboard to read or change one.",
      Demo: SplitDemo,
      pros: [
        'Go through tasks and change them without leaving the dashboard.',
        "Works as the Skills page does, with a skill's details beside its list.",
        'The list stays in view, so the next task is one click away.',
      ],
      cons: [
        'The list is narrow, so only the name and the project show.',
        "A task opens in a pane narrower than the chat's place, rather than on the page of its own you picked before.",
      ],
      basis: "Linear's inbox and triage, with the issue beside the list, and the app's Skills page",
    },
  ],
  recommendation:
    "B. A board reads as a dashboard, every project side by side with its count, and it's ready for what comes next: once Claude works on tasks, its columns can be where each task stands, the board of sessions by status the app plans, as Cline's board is. A is the plainest and fits the most tasks on a screen; C gives counts that say little while a task has only a project; and D makes going through tasks quick, but takes a task's page out of the chat's place.",
  wide: true,
};
