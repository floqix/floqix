import type { Review } from '@/lib/interfaces/Review';
import { DoneGroupDemo } from './components/DoneGroupDemo';
import { RecentlyDoneDemo } from './components/RecentlyDoneDemo';
import { ShowMenuDemo } from './components/ShowMenuDemo';
import { SwitchDemo } from './components/SwitchDemo';

// The review of how the Tasks page hides the tasks that are done.
export const review: Review = {
  title: 'How should the Tasks page hide done tasks?',
  intro:
    "Today a done task keeps its row for good, among the ones that still need you, until you delete it. Each option below is a working Tasks page with the same nine tasks, five of them done. Two things make this app different from most trackers: Claude sets tasks to Done itself, often while you're elsewhere, and you drag the rows into an order of your own. So under each demo, have Claude finish a task and watch its row. Then search for “search page”, which matches one task that's done and one that isn't.",
  research: [
    {
      name: 'Apple Reminders',
      what: 'A completed reminder is saved but hidden in its list. At the top of the list, Completed has a Show button.',
      url: 'https://support.apple.com/guide/reminders/mark-reminders-complete-or-incomplete-remndbeda47c/mac',
    },
    {
      name: 'Todoist',
      what: 'A Completed tasks switch in the Display menu shows them at the bottom of the active list. Search covers completed tasks, but filters can’t include them.',
      url: 'https://www.todoist.com/help/articles/view-completed-tasks-in-todoist-J19h2s',
    },
    {
      name: 'Microsoft To Do',
      what: 'Users describe a Completed heading under the list, which you click to fold. Some looked for a Hide completed command and couldn’t find it. This is from a forum thread, not documentation.',
      url: 'https://techcommunity.microsoft.com/discussions/to-do/how-to-hide-completed-tasks/2425118',
    },
    {
      name: 'Things',
      what: 'Completed to-dos end up in a separate list, the Logbook, and stay there indefinitely.',
      url: 'https://culturedcode.com/things/support/articles/4001304/',
    },
    {
      name: 'Linear',
      what: 'Since 2021 you can hide all completed issues in the view of all issues.',
      url: 'https://linear.app/changelog/2021-11-08-linear-preview-new-filters',
    },
    {
      name: 'Linear’s projects',
      what: 'Its display options show the projects completed in the last week, month or year, all of them, or none.',
      url: 'https://linear.app/docs/display-options',
    },
    {
      name: 'Jira',
      what: 'Its Kanban boards hide completed issues after two weeks by default, and search still finds them. This is from community answers, some of which disagree on which boards let you change it.',
      url: 'https://community.atlassian.com/forums/Jira-questions/How-to-hide-old-Done-issues-in-the-Board/qaq-p/1928375',
    },
    {
      name: 'GitHub Projects',
      what: 'You hide them with a filter you type, -status:done.',
      url: 'https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/filtering-projects',
    },
    {
      name: 'GitHub’s auto-archive',
      what: 'A workflow you turn on, which archives items not updated for a time you set. They can be restored.',
      url: 'https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/archiving-items-automatically',
    },
    {
      name: 'The UK’s DWP design system',
      what: 'On filters in general: say what is filtered near the results, so that people know that something is hidden.',
      url: 'https://design-system.dwp.gov.uk/research/filters/design-notes',
    },
  ],
  wide: true,
  options: [
    {
      letter: 'A',
      name: 'A Show done switch',
      summary: 'Done tasks are hidden. A switch beside Group by shows them again, each in its own position, and says how many there are.',
      Demo: SwitchDemo,
      pros: ['Says what it does in two words', 'Done tasks keep their position in your order', 'The table holds nothing but open tasks'],
      cons: ['A row vanishes when Claude finishes it, and only the number changes', 'Turned on, done and open tasks are mixed again', 'One more control in the toolbar'],
      basis: 'Todoist’s Completed tasks switch',
    },
    {
      letter: 'B',
      name: 'A Done group, folded',
      summary: 'Done tasks go under a Done heading at the foot of the table, with their number. It starts folded: click it to open it. A search that finds done tasks opens it by itself.',
      Demo: DoneGroupDemo,
      pros: [
        'You can see where a finished task went, and take it back from there',
        'Open and done tasks never mix, even with the group open',
        'No new control in the toolbar',
      ],
      cons: ['The heading always takes a row', 'In a long table you scroll to reach it', 'Under Group by project, done tasks leave their project’s group'],
      basis: 'Microsoft To Do’s Completed heading, and Todoist, which puts completed tasks at the bottom',
    },
    {
      letter: 'C',
      name: 'A Show menu',
      summary: 'A filter beside Group by: Not done, All or Done. It starts on Not done.',
      Demo: ShowMenuDemo,
      pros: ['The only option that can show done tasks alone', 'Could later filter by other statuses'],
      cons: ['Two clicks to see done tasks', 'It narrows the search too, so a done task isn’t found until you change it', 'Nothing says how many are hidden'],
      basis: 'GitHub Projects’ status filter',
    },
    {
      letter: 'D',
      name: 'Hide after a day',
      summary: 'A done task keeps its row for a day, then hides by itself. A menu changes that to none, a week or all.',
      Demo: RecentlyDoneDemo,
      pros: ['You still see what Claude finished today', 'The table clears itself with nothing to do'],
      cons: [
        'Rows disappear at a moment you didn’t choose',
        'Doesn’t clear the table right after a busy day',
        'The app has to start saving when a task was done. Tasks that are done already have no such time',
      ],
      basis: 'Jira’s Kanban boards, and Linear’s completed projects',
    },
  ],
  recommendation:
    'B. It clears done tasks out of the way at once, as you asked, and it is the only option where you can see where a task went when Claude finishes it without you. If what you want is a table with no trace of done tasks, choose A. In either one I suggest three things: hidden from the start, your choice remembered after the app closes, and a search that always looks through done tasks too. None of the options deletes anything, and Mark as not done brings a task back.',
};
