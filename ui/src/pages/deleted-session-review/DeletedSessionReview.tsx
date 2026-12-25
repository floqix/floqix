import type { Review } from '@/lib/interfaces/Review';
import { IconDemo } from './components/IconDemo';
import { MenuDemo } from './components/MenuDemo';
import { WordDemo } from './components/WordDemo';

// The review of what the Tasks page's Session column shows once a task's session is deleted.
export const review: Review = {
  title: "What should a task show once its session is deleted?",
  wide: true,
  intro:
    "You asked for a deleted icon in the Session column, with the task's status left as it was. Every option does both. Today the cell goes blank, and To do, In progress and User input fall back to No status. In the demos, T-19, T-20, T-22 and T-23 have lost their sessions, and T-17 never had one, so its cell stays blank. Delete another session with the button under the table, set a task to To do to start it again, and try the three icons. Selecting and dragging rows are left out.",
  research: [
    {
      name: 'This app',
      what: "Deleting a session can't be undone, so the cell can't offer to restore it. Setting a task to To do already starts Claude in a new session when the task has none. The red ban sign already means Blocked, and red in this column means that a session stopped on an error.",
    },
    {
      name: 'Jira',
      what: 'A bug report shows what to avoid: an issue went on listing deleted branches, with a message that you had no permission to see them. Say that the thing was deleted, and offer nothing that opens it.',
      url: 'https://jira.atlassian.com/browse/JSWCLOUD-17818',
    },
    {
      name: 'GitHub',
      what: "A closed pull request outlives its deleted branch, and the way back, Restore branch, is on the pull request itself. We can't restore a session, but we can offer the next step in the same way, where you notice the loss.",
      url: 'https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-branches-in-your-repository/deleting-and-restoring-branches-in-a-pull-request',
    },
    {
      name: 'GitLab',
      what: "Deleting a user can keep their work, moved to a placeholder called Ghost User. The record stays, and a stand-in fills the gap rather than a blank.",
      url: 'https://docs.gitlab.com/user/profile/account/delete_account/',
    },
    {
      name: 'Nielsen Norman Group',
      what: 'Few icons are understood by everyone, so an icon needs a text label, visible without pointing at it.',
      url: 'https://www.nngroup.com/articles/icon-usability/',
    },
    {
      name: "GitHub's Primer",
      what: "Never put a tooltip on something that isn't interactive, and keep what matters on the page rather than in a tooltip. This counts against an icon alone.",
      url: 'https://primer.style/product/components/tooltip/guidelines/',
    },
    {
      name: 'WCAG',
      what: "Colour can't be the only way to tell something. A greyer Open button wouldn't be enough: the shape or the words have to change too.",
      url: 'https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'The icon alone',
      summary: 'What you described: a grey icon where Open was. Pointing at it says "Session deleted".',
      Demo: IconDemo,
      pros: ['The quietest, in a long list of done tasks', 'The smallest change'],
      cons: [
        'You have to learn the icon, or point at it',
        "The keyboard can't reach its tooltip, though screen readers do hear it",
        "To start again, you have to know that To do does it",
      ],
    },
    {
      letter: 'B',
      name: 'The icon and "Deleted"',
      summary: 'The same icon with the word beside it, lined up with Open but without its button, as there is nothing to open.',
      Demo: WordDemo,
      pros: ['Understood at a glance, with nothing to point at', 'Fits the column at its current width'],
      cons: ['More grey text in a list with many deleted sessions', 'To start again, you have to know that To do does it'],
      basis: "Nielsen Norman Group's advice on icons",
    },
    {
      letter: 'C',
      name: 'The icon and "Deleted", with a menu',
      summary: 'Looks like B until you point at it. A click opens a menu that says what happened and offers Start again, which has Claude start on the task in a new session.',
      Demo: MenuDemo,
      pros: [
        'A task left at In progress or To do has its way forward right there',
        'Works the same with the mouse and the keyboard',
        "Its cell opens a menu, as the row's other cells do",
      ],
      cons: ['The most to build', 'Start again is of little use on a done task', 'A second way to do what To do does'],
      basis: "GitHub's Restore branch, on the pull request that lost its branch",
    },
  ],
  recommendation:
    "C, with the chat icon with an x. Keeping the status means that a task can say In progress or To do with nobody working on it. The word explains that, and the menu fixes it. If you want it simpler, B says as much, and the menu can come later. I'd avoid the trash icon, as the row's own menu uses it for Delete task, so it reads as a button that deletes. Whichever you pick: the icon stays grey, as you deleted the session yourself and nothing went wrong; it goes once a new session starts on the task; and picking To do again on a task already at To do has to start it, which it doesn't today. Deleting a project deletes its sessions, so their tasks get the icon too. Sessions deleted before this change can't be marked, as the app kept no record of them.",
};
