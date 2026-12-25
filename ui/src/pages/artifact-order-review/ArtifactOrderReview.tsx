import type { Review } from '@/lib/interfaces/Review';
import { DayHeadingsDemo } from './components/DayHeadingsDemo';
import { FilterDemo } from './components/FilterDemo';
import { PlainListDemo } from './components/PlainListDemo';
import { TimelineDemo } from './components/TimelineDemo';

// The review of how the side panel lists a session's artifacts by when each was made.
export const review: Review = {
  title: 'How should the Artifacts tab order what Claude made?',
  intro:
    'Today the tab groups artifacts by kind: previews, then pull requests, then commits, each newest first. You asked for them by the date and time they were created. Every option here is one list in that order, the newest at the top. They differ in how they show the date, and in how you find one kind among the others. Under each demo, make a commit to see where a new artifact goes, and change the preview to see that it keeps its position. The demos leave out the pages in the thumbnails and the buttons on the cards, which would stay as they are.',
  research: [
    {
      name: 'Git',
      what: 'git log prints commits "in reverse chronological order by default", so the newest is first.',
      url: 'https://git-scm.com/docs/git-log',
    },
    {
      name: 'VS Code',
      what: 'Its Timeline mixes commits and file saves in one list. Extensions must return items "ordered from newest to oldest", and a filter picks which sources show.',
      url: 'https://code.visualstudio.com/api/extension-guides/timeline',
    },
    {
      name: 'GitHub',
      what: "A repository's activity view lists pushes, merges and branch changes together, with a filter by activity type and by time period.",
      url: 'https://docs.github.com/en/repositories/viewing-activity-and-data-for-your-repository/using-the-activity-view-to-see-changes-to-a-repository',
    },
    {
      name: 'GitLab',
      what: 'Its API returns merge requests by when they were created, not updated, and newest first unless you ask otherwise.',
      url: 'https://docs.gitlab.com/api/merge_requests/',
    },
    {
      name: 'Wikipedia for iOS',
      what: 'Its activity timeline has a section for each day, the most recent at the top, headed Today, Yesterday, then the date.',
      url: 'https://phabricator.wikimedia.org/T407009',
    },
    {
      name: "GitHub's Primer",
      what: 'For dense, narrow lists it recommends compact absolute dates, such as "today at 3:04 PM", over a long format.',
      url: 'https://primer.style/product/components/relative-time/guidelines',
    },
    {
      name: 'Claude Science and Google Antigravity',
      what: 'The closest products, as they list what an agent made. Their documentation doesn\'t say how they order it, so they settle nothing here. Claude Science does keep a file saved again as a new version of the same artifact.',
      url: 'https://claude.com/docs/claude-science/artifacts',
    },
  ],
  options: [
    {
      letter: 'A',
      name: 'One plain list',
      summary: 'Cards and lines as they look today, in one list. Each has its own day and time.',
      Demo: PlainListDemo,
      pros: ['The smallest change', 'Each artifact says its full date by itself'],
      cons: ['The day repeats on every artifact', 'Nothing separates one day from the next in a long session'],
      basis: 'git log',
    },
    {
      letter: 'B',
      name: 'Day headings',
      summary: "The same list, under Today, Yesterday and then the date. A day's heading stays at the top as you scroll through it.",
      Demo: DayHeadingsDemo,
      pros: ['You see at once what was made today', 'Each artifact needs only its time', 'Previews keep their thumbnails'],
      cons: ['A session of one day has a single heading', 'Many commits can push a preview far down'],
      basis: "Wikipedia for iOS's activity timeline",
    },
    {
      letter: 'C',
      name: 'Compact timeline',
      summary: "Every artifact is a row of the same height, with an icon for its kind, on a line that joins the day's.",
      Demo: TimelineDemo,
      pros: ['The most artifacts in view', 'Reads most clearly as a history'],
      cons: ['Previews lose their thumbnails, and pull requests their buttons, until you open or point at them', 'What you most need to review looks like any commit'],
      basis: "VS Code's Timeline",
    },
    {
      letter: 'D',
      name: 'Day headings and a filter',
      summary: "Option B, with a filter by kind in place of the counts under the title. It always opens on All.",
      Demo: FilterDemo,
      pros: ['By date, and one click still shows only the previews', "The filter's counts replace the line that has them today"],
      cons: ['One more control in a narrow panel', 'Of little use in a session with only a few artifacts'],
      basis: "GitHub's activity view and VS Code's Timeline, which filter by activity type and by source",
    },
  ],
  recommendation:
    'D. It gives the order you asked for, with the day easy to see, and keeps the one thing that grouping by kind did well: finding the previews among many commits. If you would rather have no filter, B is the same list without it, and the filter can come later. In every option I suggest that a preview keeps the position of when it was first made and says "Edited" with the time when Claude changes it, as you asked for the date created. The app keeps only the last time today, so previews from before this change would go by that.',
};
