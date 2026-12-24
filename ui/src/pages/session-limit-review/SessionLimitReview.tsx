import type { Review } from '@/lib/interfaces/Review';
import { AdvancedMenuDemo } from './components/advanced-menu-demo/AdvancedMenuDemo';
import { MarksDemo } from './components/marks-demo/MarksDemo';
import { ProjectsTabDemo } from './components/projects-tab-demo/ProjectsTabDemo';
import { SettingsPopupDemo } from './components/settings-popup-demo/SettingsPopupDemo';

// How many of a project's sessions may run at once: where you set it, and how a session
// that waits its turn looks.
export const review: Review = {
  title: 'Limiting how many of a project’s sessions run at once',
  intro:
    'A project can have a limit on how many of its sessions run at the same time. There’s none until you set one under Advanced, which starts hidden. There are two things to pick: where Advanced goes (A, B or C), and the mark on a session that waits its turn (1, 2 or 3). Your rule is the same in every demo: only a running session counts, so one that’s done or needs you leaves its place to the next in line. To show that, the second session asks you something after four seconds. Nothing real runs.',
  research: [
    {
      name: 'Claude’s desktop app',
      what: 'By a user’s report, it runs at most 3 scheduled tasks at once, and one that waits for your permission keeps its place. One night, three of those held every place, and 4,290 runs were skipped. Your rule prevents that.',
      url: 'https://github.com/anthropics/claude-code/issues/91387',
    },
    {
      name: 'Trigger.dev',
      what: 'Has your rule too: a run that waits for something doesn’t count, and needs a place again before it goes on.',
      url: 'https://trigger.dev/docs/queue-concurrency',
    },
    {
      name: 'Inngest',
      what: 'The same: a run that goes on again “must wait for a free slot if the limit is full”.',
      url: 'https://www.inngest.com/docs/guides/concurrency',
    },
    {
      name: 'Claude Code’s Remote Control',
      what: 'Takes 32 sessions at once. Past that, a user found, new requests went silently into whichever session was open last. So here, a session that’s held back says so, and why.',
      url: 'https://github.com/anthropics/claude-code/issues/80452',
    },
    {
      name: 'Vercel',
      what: 'Gives a build that waits a Start Building Now, which runs it whatever it was waiting for. Start now does the same here.',
      url: 'https://vercel.com/docs/builds/managing-builds',
    },
    {
      name: 'Buildkite',
      what: 'Warns that raising a limit can leave the jobs already waiting stuck. So here, a new limit applies to them at once.',
      url: 'https://buildkite.com/docs/pipelines/controlling-concurrency',
    },
    {
      name: 'Nielsen Norman Group',
      what: 'Advises keeping settings few people need one level down, and no deeper.',
      url: 'https://www.nngroup.com/articles/progressive-disclosure/',
    },
    {
      name: 'Microsoft, on hidden settings',
      what: 'Warns that people “may assume that if they can’t see something, it doesn’t exist”. So a folded Advanced says when a limit is set, and a session that waits can take you to it.',
      url: 'https://learn.microsoft.com/en-us/windows/win32/uxguide/ctrl-progressive-disclosure-controls',
    },
    {
      name: 'Microsoft, on numbers',
      what: 'Says to show a word rather than a number with a special meaning. So the setting says Unlimited, not 0.',
      url: 'https://learn.microsoft.com/en-us/windows/win32/uxguide/ctrl-spin-controls',
    },
    {
      name: 'VS Code',
      what: 'Marks a test that waits to run with a clock.',
      url: 'https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/testing/browser/icons.ts',
    },
    {
      name: 'AWS',
      what: 'Marks what’s pending with a clock in a ring, in grey.',
      url: 'https://github.com/cloudscape-design/components/blob/main/src/icon/icons/status-pending.svg',
    },
  ],
  wide: true,
  options: [
    {
      letter: 'A',
      name: 'Project settings, with Advanced folded',
      summary:
        'A project’s ⋮ gets Project settings: a popup with its name, its folder, and Advanced, folded. Once a limit is set, the folded row says so. New project, which asks for the same name and folder, could have the same Advanced.',
      Demo: SettingsPopupDemo,
      pros: [
        'On the project itself, where you’d look for it.',
        'Room to say what the limit does and what counts.',
        'The next setting a project gets has a place already.',
        'A session that waits can take you there, with Change limit.',
      ],
      cons: ['The most clicks: six, with Save.', 'Adds a row to the ⋮ menu, which you asked to have only Rename and Delete project.'],
      basis: 'New project, which it looks like',
    },
    {
      letter: 'B',
      name: 'Advanced in the ⋮ menu',
      summary: 'A project’s ⋮ gets Advanced, which opens a second menu with the limits. The one you pick applies at once.',
      Demo: AdvancedMenuDemo,
      pros: ['The quickest: two clicks, and no popup.', 'The least to build.'],
      cons: [
        'No room to say what the limit does or what counts.',
        'A session that waits can say what holds it back, but can’t take you there.',
        'A menu inside a menu gets crowded once there are more settings.',
        'Adds a row to the ⋮ menu, as A does.',
      ],
    },
    {
      letter: 'C',
      name: 'A Projects tab in Settings',
      summary: 'Settings gets a Projects tab, with every project and its own Advanced, folded. The limit applies as you pick it, as Settings’ switches do.',
      Demo: ProjectsTabDemo,
      pros: ['Every project’s limit in one place.', 'The ⋮ menu keeps its two rows.', 'Room to explain, and a session that waits can take you there, as in A.'],
      cons: [
        'Far from the project: you leave the chat, then find the project again in a list.',
        'Settings has been about the whole app so far, so you may not look for a project’s there.',
        'A long page once you have many projects.',
      ],
    },
    {
      letter: '1, 2 or 3',
      name: 'The mark on a session that waits its turn',
      summary:
        'The same moment three times, with a limit of 2: two sessions run, one needs you and so frees its place, and two wait. The mark is grey in all three, as a session that waits needs nothing from you. Point at one to see why it waits. To see a mark come and go, pick it over any demo above.',
      Demo: MarksDemo,
      pros: [
        '1, the clock, is a ring like the ?, ! and ✓, and reads as waiting at this size.',
        '2, the hourglass, can’t be taken for any other mark in the sidebar.',
        '3, the number, says how far along the line a session is, without pointing at it.',
      ],
      cons: [
        '1: the app has a clock already, a red one, for a usage limit you’ve reached.',
        '2: the app’s icon set has none, so it comes from another, and has no ring as the others do.',
        '3: a grey number looks like a count, as the number of unread sessions on the project’s row is one.',
      ],
      basis: 'VS Code and AWS, for the clock',
    },
  ],
  recommendation:
    'A with 1. A keeps the limit with its project, has room to say what it does, and gives later settings a place. The clock is what others use for the same thing. One rule to settle, whichever you pick: when you answer a session while the project is full, here it waits its turn, first in line, so that no more than your limit ever run at once. It could go on at once instead, one over the limit. And a session that left something running, such as a dev server, still shows the spinner, so it counts as running.',
};
