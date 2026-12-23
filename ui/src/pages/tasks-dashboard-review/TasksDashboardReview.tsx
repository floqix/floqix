import type { Review } from '@/lib/interfaces/Review';
import { BacklogDemo } from './components/backlog-demo/BacklogDemo';
import { JiraTableDemo } from './components/jira-table-demo/JiraTableDemo';
import { LinearListDemo } from './components/linear-list-demo/LinearListDemo';
import { SheetDemo } from './components/sheet-demo/SheetDemo';

// The Tasks page, which a click on Tasks in the sidebar opens in the chat's place: every
// task a row, as Jira lists work items, and how the rows work.
export const review: Review = {
  title: 'The Tasks page: every task a row',
  intro:
    "Clicking Tasks in the sidebar replaces the chat with a page of every task, a row to each, as Jira lists work items. To be worth a row, a task needs more than a name, a description and a project, so the rows show fields tasks don't have yet, which the option picked would add: a key such as T-12, a status (To do, In progress or Done), set by hand until Claude works on tasks, a priority, and the day it was made. Every option has the Skills page's top, with its search and New task, and opens a task on its own page, with Tasks at its top left to come back. A and B follow Jira's list and Linear's; C and D are less usual: a backlog that ranks what Claude would take on first, and a sheet you type into. Nothing is saved, and Start over puts a demo back as it began.",
  research: [
    {
      name: "Jira's list",
      what: 'Work items are rows and their fields columns. You change a status or a priority in its cell, create work items in the list itself, group them by a field, and check several to change them at once.',
      url: 'https://support.atlassian.com/jira-software-cloud/docs/organize-the-list-view/',
    },
    {
      name: "Jira's backlog",
      what: 'Work items in one ranked list: dragging one up or down ranks it, and the top of it is what the team takes on next.',
      url: 'https://support.atlassian.com/jira-software-cloud/docs/rank-an-issue/',
    },
    {
      name: 'Linear',
      what: 'Issues are dense one-line rows, grouped by status, project or another field, ordered by priority or date, with Display options saying which fields show. J and K move between rows and X selects.',
      url: 'https://linear.app/docs/display-options',
    },
    {
      name: 'GitHub Projects',
      what: "A table of items, its fields columns you show or hide. Grouping by a field puts totals in each group's heading, dragging an item into another group changes that field, and slicing lists a field's values in a panel that narrows the table.",
      url: 'https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/customizing-the-table-layout',
    },
    {
      name: 'Airtable',
      what: 'A grid you type into cell by cell, in four row heights, the densest by default; Space opens a row as an expanded record.',
      url: 'https://support.airtable.com/docs/airtable-grid-view',
    },
    {
      name: 'Todoist',
      what: 'Quick Add makes a whole task from one line: # names its project, p1 to p4 its priority, and dates are read from plain words.',
      url: 'https://www.todoist.com/help/articles/use-task-quick-add-in-todoist-va4Lhpzz',
    },
    {
      name: "GitHub Copilot's agents",
      what: 'The agents page lists every session an agent works in, each saying where it stands, such as queued, working, waiting for review or completed.',
      url: 'https://docs.github.com/en/copilot/how-tos/use-copilot-agents/coding-agent/track-copilot-sessions',
    },
    {
      name: 'Nielsen Norman Group',
      what: "A table serves four jobs: finding rows, comparing them, viewing or changing one, and acting on several. A panel beside it keeps the rows in view where a popup hides them, and bulk actions belong in a bar that comes with a selection.",
      url: 'https://www.nngroup.com/articles/data-tables/',
    },
    {
      name: 'Carbon',
      what: "IBM's design system sizes a table's rows from 24 to 64px: 40px by default, 32px for dense tables, and taller rows for two lines of text.",
      url: 'https://carbondesignsystem.com/components/data-table/usage/',
    },
  ],
  options: [
    {
      letter: 'A',
      name: "Jira's list: a field to each column",
      summary:
        "Every task is a row and every field a column: its key, its name, its project, its status, its priority and the day it was made. Click a project, status or priority to change it in its cell, a heading to sort by it, and Group by to put the rows under their status or project. Checking rows brings up a bar that changes or deletes them all at once, and Create task, the last row, adds tasks one after another.",
      Demo: JiraTableDemo,
      pros: [
        "Jira's list, as you described: each task's fields side by side, to compare and change without opening it.",
        'Sorting, grouping and changing many at once, for when tasks pile up.',
        'Ready for Claude: once it works on tasks, the status column moves on by itself.',
      ],
      cons: [
        'The most to read, and the name gets the least room in a narrow window.',
        'Worth a table only with the new fields: a key, a status, a priority and a date.',
      ],
      basis: "Jira's list and GitHub Projects' table, with the bulk actions NN/g recommends",
    },
    {
      letter: 'B',
      name: "Linear's list: dense rows the keyboard drives",
      summary:
        'Each task is one line: its priority, key, status, name, the start of its description, its project and its date, grouped by status or by project and ordered by priority or newest first. The keyboard moves through the rows, as the list takes it when it opens: Enter opens a task, Space peeks at it beside the list, and X selects it.',
      Demo: LinearListDemo,
      pros: [
        'The most tasks on a screen, each still saying where it stands at a glance.',
        'Quick from the keyboard: move, peek and open without the mouse.',
        'A peek reads a whole task without leaving the list.',
      ],
      cons: [
        "A row's fields can't be changed in place: that's on the task's page.",
        'The keys take learning, and the icons a moment to read.',
      ],
      basis: "Linear's list, its display options and its keys, and Airtable's expanded record",
    },
    {
      letter: 'C',
      name: "A backlog for Claude: what's up next",
      summary:
        "The tasks are ranked, as Jira's backlog ranks work, in two parts: Up next, the few Claude would take on first, from the top, once it works on tasks, and the backlog under it. Drag a task to rank it, or its arrow moves it between the two. Done tasks fold away, and the backlog's last row adds tasks one after another.",
      Demo: BacklogDemo,
      pros: [
        'It says what matters most first, which is what a queue for an agent needs.',
        'Ranking by dragging is quicker than setting priorities when there is one order to follow.',
        "Ready for Claude: Up next becomes what it works through, as GitHub's agents work through what's handed to them.",
      ],
      cons: [
        'Fewer fields on a row, and no sorting by them: the order is yours.',
        'Up next means little until Claude works on tasks.',
      ],
      basis: "Jira's backlog, ranked by dragging, and the queue of GitHub Copilot's agents",
    },
    {
      letter: 'D',
      name: 'A sheet you type into',
      summary:
        'The tasks are a sheet: you type into any cell, its name or its description, and pick its project, status and priority, without opening it. A line over the sheet makes a task from one sentence, reading #pantry as its project and !high or p1 as its priority. A row\'s arrow opens its page, for a long description.',
      Demo: SheetDemo,
      pros: [
        'The quickest to write and change: no page to open, and Tab goes from cell to cell.',
        "The quick add makes a whole task from one line, as Todoist's does.",
        'Two lines of every description show.',
      ],
      cons: [
        'Every cell is a field, so one is easy to change by mistake.',
        'The rows are taller, so fewer fit on a screen.',
      ],
      basis: "Airtable's grid, Notion's table and Todoist's Quick Add",
    },
  ],
  recommendation:
    "A. It's the Jira list you described, and the one that holds up as tasks pile up: every field side by side, sorted, grouped and changed in place, many at a time. Two pieces of the others would sit well on it later: D's quick add over the table, and C's Up next as a group at its top once Claude works on tasks. B is quicker from the keyboard but changes nothing in place, and D edits most freely but makes a change by mistake easy.",
  wide: true,
};
