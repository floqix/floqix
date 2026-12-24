import type { Review } from '@/lib/interfaces/Review';
import { BoxDemo } from './components/box-demo/BoxDemo';
import { DialogDemo } from './components/dialog-demo/DialogDemo';
import { PageDemo } from './components/page-demo/PageDemo';
import { TableDemo } from './components/table-demo/TableDemo';

// The review of how a new task gets a button that creates it: today New task opens a page
// that has already made the task, with nothing on it to press when you're done. Each
// option writes a task in another place, the page, a dialog, the table or a box at the
// page's foot, and each ends in Create task.
export const review: Review = {
  title: 'New task: a button that creates it',
  intro:
    "Today New task opens a page that has already made the task and keeps it as you type, so there's nothing to press when you're done. In every option here, New task starts a task and Create task finishes it: until you press it there's no task, and once you do, its row lights up in the table. Leave halfway and what you wrote is still there the next time; only Cancel drops it. A task you've made still saves as you type, and now says Saved when it has.",
  research: [
    {
      name: 'Nielsen Norman Group',
      what: 'Most people assume nothing has changed until they press Save or Apply, and where a page saves by itself, they look around it for the missing button.',
      url: 'https://www.nngroup.com/articles/efficiency-vs-expectations/',
    },
    {
      name: "GitHub's Primer",
      what: 'New opens the form and Create finishes it, so here New task and Create task. Create is never greyed out, and what you made then shows in place.',
      url: 'https://primer.style/product/scenario-patterns/create/',
    },
    {
      name: 'GitHub Issues',
      what: 'New issue opens a page with a title and a description, and a button that submits it.',
      url: 'https://docs.github.com/en/articles/creating-an-issue',
    },
    {
      name: 'Linear',
      what: 'A dialog over the list. Closing it halfway keeps a draft.',
      url: 'https://linear.app/docs/creating-issues',
    },
    {
      name: 'Jira',
      what: 'A dialog that ends in Create, with a Create another checkbox to make several in a row.',
      url: 'https://support.atlassian.com/jira-software-cloud/docs/create-a-work-item-and-a-subtask/',
    },
    {
      name: 'Todoist',
      what: 'In a project you press Add task, write its name, then press Add task to finish.',
      url: 'https://www.todoist.com/help/todoist/get-started/get-started-with-todoist-OgNNJR',
    },
    {
      name: 'Vibe Kanban',
      what: 'Tasks for coding agents, as here. Create Task only writes one down; Create & Start also has an agent start on it.',
      url: 'https://vibekanban.com/docs/core-features/creating-tasks',
    },
    {
      name: "GitHub Copilot's agents",
      what: 'A box to write the task in, with the repository picked in it and a button that starts it.',
      url: 'https://docs.github.com/en/copilot/how-tos/use-copilot-agents/cloud-agent/use-cloud-agent-on-github',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'The page you have now, ending in Create task',
      summary:
        "New task opens the page it opens today, which now ends in Cancel and Create task. Create task takes you back to the table. For a quick one, the table's last line still adds a task by name, with a Create task button of its own.",
      Demo: PageDemo,
      pros: [
        'It keeps the page you picked, with its room for a long description.',
        'It changes the least: the page stays as it is and gets an end.',
        "A new task looks the same as one you've made.",
      ],
      cons: [
        'You leave the table for each task you describe.',
        "The page works in two ways: a new task waits for Create task, and one you've made saves as you type.",
      ],
      basis: 'GitHub Issues',
    },
    {
      letter: 'B',
      name: 'A dialog, as New project has',
      summary:
        "New task opens a dialog over the table, drawn as New project's, with Cancel and Create task at its foot. Create another keeps it open for the next one. The page is then only for tasks you've made. The table's last line is as in A.",
      Demo: DialogDemo,
      pros: [
        'It works as New project does, so you make things one way across the app.',
        'The table stays in view behind it.',
        'Create another makes several in a row, descriptions and all.',
      ],
      cons: ['It has less room for a long description than the page.', 'You picked the page over a dialog when tasks were first designed.'],
      basis: 'Linear, Jira, GitHub Projects',
    },
    {
      letter: 'C',
      name: 'A form in the table',
      summary:
        "New task, at the top or at the table's end, opens a small form where the task's row will be, with Cancel and Create task. The row appears just above the form, which stays open and empty for the next one.",
      Demo: TableDemo,
      pros: [
        'You never leave the table, and you write the task where it will be.',
        'It is the quickest for several tasks with descriptions.',
        'There is one way to make a task, where today there are two.',
      ],
      cons: [
        'It has less room for a long description than the page.',
        'With many tasks, New task at the top jumps to the far end of the table, and once the table is sorted, the new row can land away from the form.',
        'A form inside a table is new to the app.',
      ],
      basis: "Todoist, and the Create line at the end of Jira's list",
    },
    {
      letter: 'D',
      name: "A box at the page's foot, as a chat has",
      summary:
        "The page always has a box to write a task in, where a chat has its text box, with the project picked in it and Create task where the send button is. The first line is the task's name, and the rest its description.",
      Demo: BoxDemo,
      pros: ['It is always there, so there is nothing to open.', "You write a task as you'd write to Claude.", 'There is one way to make a task, where today there are two.'],
      cons: [
        'That the first line is the name has to be learned.',
        "It looks like a chat's text box, so you could expect Claude to start right away.",
        'It takes room from the table all the time.',
      ],
      basis: "GitHub Copilot's agents, Google's Jules",
    },
  ],
  recommendation:
    "A. It gives the page you already picked a clear end, and keeps its room for saying what Claude should do, which matters most in a task you hand over. The table's last line, with its own Create task button, covers the quick ones. If you'd rather not leave the table, take B, which works as New project does. Once Claude can work on tasks, Create and start can sit beside Create task in any of the four.",
  wide: true,
};
