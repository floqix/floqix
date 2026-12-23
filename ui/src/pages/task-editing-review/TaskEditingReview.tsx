import type { Review } from '@/lib/interfaces/Review';
import { PageDemo } from './components/PageDemo';
import { PopupAndPageDemo } from './components/PopupAndPageDemo';
import { PopupDemo } from './components/PopupDemo';
import { SidebarDemo } from './components/sidebar-demo/SidebarDemo';

// Tasks in the sidebar's Tasks section: where you make a task, with its name, description
// and project, and where it opens when you click it to change it.
export const review: Review = {
  title: 'Tasks: making one, opening it and deleting it',
  intro:
    "Tasks get a + beside their heading, as Sessions and Projects have, and a chevron, now that there's something under it to fold away. A task has a name, a description and the project it's for, picked from a dropdown that starts at No project, which leaves it for a session under Sessions. It shows under Tasks by its name, with an empty ring where a session has its mark. Pointing at it shows the trash at its row's end, as a session's row does, and deleting asks first, as it does for a session. Nothing runs yet: a task is only written down. The options differ in where you make a task and where it opens when you click it: A in a popup, as New project; B on a page in the chat's place, kept as you type; C a popup to make it and a page to open it; and D in the sidebar itself, with a card beside the row for the rest. In the demos, only the sessions' rows and the Tasks section work, and Start over puts a demo back as it began.",
  research: [
    {
      name: 'Linear',
      what: "Create issue opens a popup with the title, the description and the issue's properties, such as its project. Clicking an issue opens it as a page, where its title and description are edited in place.",
      url: 'https://linear.app/docs/creating-issues',
    },
    {
      name: 'Jira',
      what: 'Create opens a dialog with the space, the work type, a summary and a description. The work item then opens in a view where each field is edited in place.',
      url: 'https://support.atlassian.com/jira-software-cloud/docs/create-an-issue-and-a-subtask/',
    },
    {
      name: 'Todoist',
      what: "Add task opens a form in the list itself, with the task's name, a description, and a project picker at its foot that starts at Inbox. Clicking a task opens it in a popup over the list to change it.",
    },
    {
      name: 'Trello',
      what: 'Add a card, at the foot of a list, takes the card\'s title in the list itself. Clicking a card opens it in a large popup over the board, with its description.',
    },
    {
      name: 'GitHub Projects',
      what: 'Add item, at the foot of a table or board, makes a draft issue from the title you type. Clicking it opens a panel at the side, where its title and body are edited.',
      url: 'https://docs.github.com/en/issues/planning-and-tracking-with-projects/managing-items-in-your-project/adding-items-to-your-project',
    },
    {
      name: 'Notion',
      what: "The sidebar's + makes a page and opens it, with the cursor in its title, and keeps what you write as you type.",
    },
    {
      name: 'Apple Reminders',
      what: "A new reminder is typed straight into the list, and its ⓘ opens its details, such as notes, beside it.",
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'A popup, as New project',
      summary:
        "The + opens New task: Name, Description and Project, with Create task. Clicking a task's row opens the same popup as Edit task, its fields filled in, with Save. The chat stays where it is underneath.",
      Demo: PopupDemo,
      pros: [
        "It works as New project does, so there's nothing new to learn: fields with labels, then Cancel or Create task.",
        'Nothing changes until you press Save, and Cancel leaves the task as it was.',
        'The fewest new parts: one popup makes and changes a task, and the chat never moves.',
      ],
      cons: [
        'Reading a task means opening a popup, and a long description gets a box five lines tall.',
        "Later, when a task starts sessions and shows how it's going, a popup has little room for that, so the task would likely move to a page then.",
      ],
      basis: "Todoist's task view and Trello's cards, which open over the list, and Jira's Create dialog",
    },
    {
      letter: 'B',
      name: "A page in the chat's place",
      summary:
        "The + makes a task at once and opens it in the chat's place, as Settings opens there, with the cursor in its name. The name is the page's heading, the project a dropdown under it, and the description fills the page. Each change is kept as you type, with nothing to save. Clicking a task's row opens its page again.",
      Demo: PageDemo,
      pros: [
        'One place makes, shows and changes a task, with room for a long description.',
        'Room to grow: a Start button, where the task stands and the sessions it ran in can join it on the same page later.',
        'The quickest start: the + puts you straight into typing the name.',
      ],
      cons: [
        "There's no Cancel: what you type is kept, and a task you start and leave is dropped only if it's empty.",
        "Opening a task takes the chat's place, so the chat you were in is out of sight until you click its session.",
        'Kept as you type is new to the app, where a new name is kept with Enter.',
      ],
      basis: 'Notion, which makes a page at once and keeps it as you type, and Apple Notes, which drops a note left empty',
    },
    {
      letter: 'C',
      name: 'A popup to make it, a page to open it',
      summary:
        "The + opens New task, the same popup as A's, and Create task adds the task under Tasks without leaving the chat. Clicking a task's row opens it in the chat's place, as in B, where you change it as you type.",
      Demo: PopupAndPageDemo,
      pros: [
        'Making a task is quick, can be cancelled, and leaves the chat where it is, with no empty tasks left behind.',
        'An open task gets the room of a page, for a long description now and its sessions later.',
        'It works as issues do in Linear and Jira, which a task for Claude is like.',
      ],
      cons: [
        'The same fields show in two places, a popup and a page, which is more to build and keep alike.',
        "As in B, opening a task takes the chat's place.",
      ],
      basis: "Linear's issues and Jira's work items: made in a popup, opened as a page",
    },
    {
      letter: 'D',
      name: 'In the sidebar, with a card beside it',
      summary:
        "The + adds a row at the end of Tasks with a field for its name, as renaming a session does. Enter keeps it and opens the task's card beside its row, with the cursor in the description, for that and the project. Clicking a task's row opens its card, where changes are kept as you type; a click anywhere else closes it.",
      Demo: SidebarDemo,
      pros: [
        'The quickest way to jot a task down: the +, a name, Enter.',
        "The chat is never covered or replaced, and the card sits beside the task it's about.",
        'Naming a task works as renaming a session does.',
      ],
      cons: [
        'The description and the project come second, after the name.',
        'A card 320px wide is cramped for a long description, and it closes as soon as you click elsewhere.',
        'A card that opens beside a row is new to the app.',
      ],
      basis: "Apple Reminders, whose ⓘ opens a reminder's details beside it, and GitHub Projects' and Trello's lists, where you add an item by typing its title",
    },
  ],
  recommendation:
    "C. Making a task stays as quick and safe as New project, a popup you can cancel, without leaving the chat, and opening one gives it a page, with room for a long description now and, later, for a Start button, where the task stands and its sessions, as Linear's and Jira's issues have. A is the least to build, and enough while tasks are only written down, but would likely move to a page once they run; B saves a click when you make a task, but keeps whatever you type; D is the quickest way to jot one down, but its card is small for a description.",
  wide: true,
};
