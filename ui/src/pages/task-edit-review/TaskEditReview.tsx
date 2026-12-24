import type { Review } from '@/lib/interfaces/Review';
import { EditButtonDemo } from './components/edit-button-demo/EditButtonDemo';
import { MenuDemo } from './components/menu-demo/MenuDemo';
import { PencilDemo } from './components/pencil-demo/PencilDemo';
import { WholeRowDemo } from './components/whole-row-demo/WholeRowDemo';

// How the Tasks page shows the way back to a task's own page, the big screen it was
// written on, to edit it.
export const review: Review = {
  title: 'Editing a task from the Tasks page',
  intro:
    "Clicking a task's name already opens its own page, the big screen that New task opens, where you can change its name, project and description. Nothing on the Tasks page says so, though: the name is underlined only while you point right at its letters, and the hint over the table mentions only the project, status and priority. Here are four ways to show it. All of them also change that hint to say how to edit a task, open the task with the cursor at the end of its description, ready to type, and come back to the table as you left it, where the app now forgets how it was sorted, grouped, searched and scrolled. Nothing is saved, and Start over puts a demo back as it began.",
  research: [
    {
      name: 'WordPress',
      what: 'Each post in its table has an Edit link under its title, which opens it on essentially the same screen as Add New, the one it was written on.',
      url: 'https://wordpress.org/documentation/article/posts-screen/',
    },
    {
      name: 'Google Contacts',
      what: "Point at a contact's name, and click Edit on the right to change it.",
      url: 'https://support.google.com/contacts/answer/7280886',
    },
    {
      name: 'Notion',
      what: "Point at a row's first column and an OPEN button appears there, which opens the row as a page.",
      url: 'https://www.notion.com/help/intro-to-databases',
    },
    {
      name: 'Airtable',
      what: 'Point at a record and an expand icon appears next to its number, which opens the whole record. Space opens it from the keyboard.',
      url: 'https://support.airtable.com/docs/expanding-records',
    },
    {
      name: 'Todoist',
      what: 'A click on the task itself opens it, to change its name and description, and a three-dots icon beside its name holds the rest.',
      url: 'https://www.todoist.com/help/articles/introduction-to-tasks-080OAXric',
    },
    {
      name: 'Jira',
      what: "A click on a work item's key opens it in a panel beside the list, to read and change it all, while its fields change in their cells.",
      url: 'https://support.atlassian.com/jira-software-cloud/docs/create-and-edit-work-items-from-your-list/',
    },
    {
      name: 'Asana',
      what: "In 2019, a click on a task's name began to rename it rather than open it. People on its forum wrote of racing the mouse across the screen to a little word, details, and asked for the name to open the task.",
      url: 'https://forum.asana.com/t/ability-to-click-on-task-title-to-open-task-details/61642',
    },
    {
      name: 'Nielsen Norman Group',
      what: 'Buttons in the row can work for one or two actions. With more, they crowd together without their words, or hide under a hover or a general Actions menu, where they are hard to discover.',
      url: 'https://www.nngroup.com/articles/data-tables/',
    },
    {
      name: 'Carbon',
      what: "IBM's design system puts fewer than three actions in the row as icon buttons, and more in a menu. The menu's icon always shows, to say that a row has actions, though a table may show it only on hover and focus to cut the clutter.",
      url: 'https://carbondesignsystem.com/components/data-table/usage/',
    },
    {
      name: 'Accessibility writers',
      what: "Don't make a table's row itself the button. Put a real button in one of its cells, styled to fill the cell if you like.",
      url: 'https://tempertemper.net/blog/clickable-table-rows-are-a-bad-idea',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'An Edit button beside the name, as you point at the row',
      summary:
        "Pointing anywhere at a row shows Edit, with a pencil, at the end of the name's column. The whole of that column opens the task, not only the name's letters, so it's easy to hit.",
      Demo: EditButtonDemo,
      pros: [
        'It says Edit in a word, right where you read the name.',
        "The table stays as quiet as it is now: only the row you point at shows it, as a session's row in the sidebar shows its trash.",
        'It takes no column of its own, so names keep their room.',
      ],
      cons: [
        'Nothing shows on a row until you point at it, which Nielsen Norman Group warns is hard to discover. The hint over the table has to make up for it.',
        'A long name is cut a little shorter while Edit shows.',
      ],
      basis: "Notion's OPEN button, Google Contacts' Edit, and WordPress' Edit link under each post",
    },
    {
      letter: 'B',
      name: 'A pencil on every row, always there',
      summary: "Every row ends in the grey pencil that a queued message has, whether or not you point at it. A click on the name opens the task too, as now.",
      Demo: PencilDemo,
      pros: ['You see at a glance that every task can be edited, with nothing to find first.', 'It is always in the same place, so editing several tasks is quick.'],
      cons: [
        'The same pencil on every row, for one thing the name does already: more to look at in a long table.',
        "It's at the far end of the row from the name, and says what it does only by its icon.",
        "It takes a column, which a narrow window has least room for.",
      ],
      basis: "Carbon's icon buttons in the row, and the pencil on Floqix's own queued messages",
    },
    {
      letter: 'C',
      name: 'The whole row opens the task',
      summary:
        "A click anywhere on a row opens the task, but on its checkbox, project, status and priority, which work as now. A chevron at the row's end says that it opens.",
      Demo: WholeRowDemo,
      pros: ['The biggest target and the fewest things on screen: no button to find.', 'Familiar from mail and to-do apps, where a row opens what it lists.'],
      cons: [
        'Half of the row is menus, so a click that just misses a status leaves the table for the task.',
        'Nothing says Edit: a chevron says only that something opens.',
        'Accessibility writers advise against it, above all in rows that hold other controls, as these do.',
      ],
      basis: "Todoist's list",
    },
    {
      letter: 'D',
      name: 'A ⋮ menu on every row, with Edit first',
      summary:
        "Every row ends in a ⋮, as a project's row in the sidebar does. Its menu has Edit, Mark as done and Delete task, so a task can be deleted without selecting it first.",
      Demo: MenuDemo,
      pros: [
        'Room for whatever a row needs later, such as handing the task to Claude.',
        'It brings Delete to the row, which now takes selecting the task first.',
      ],
      cons: ['Editing takes two clicks, and is out of sight until the menu opens.', 'Mark as done repeats what the status already does in its cell.'],
      basis: "Todoist's three dots, and the ⋮ of Floqix's own projects",
    },
  ],
  recommendation:
    "A. You asked for a way to edit, and it's the only one that says Edit in words next to the task it edits, without filling the table with pencils. Its weak spot, that nothing shows until you point at a row, is small in a desktop app, where the pointer is on the row before you can do anything to it, and the hint over the table covers the rest. If you'd rather see it at all times, take B. D is worth adding once a row has more to do, such as starting a session on a task.",
  wide: true,
};
