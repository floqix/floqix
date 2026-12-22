import type { SampleExperiment } from './SampleExperiment';

// The experiments every demo lists, only as examples: features the README lists as not
// built yet. Board is the one whose switch shows in the demos' sidebar, where a Board
// row comes in once it's on, as a feature you turn on would come into view.
export class SampleExperiments {
  static readonly BOARD = 'board';

  static readonly ALL: readonly SampleExperiment[] = [
    {
      id: SampleExperiments.BOARD,
      name: 'Board',
      what: 'Your sessions on a board, in a column for each status: working, waiting on you and done.',
      stage: 'Early',
      missing: 'Not done yet: dragging a session to another column.',
    },
    {
      id: 'terminal',
      name: 'Terminal',
      what: "A terminal in a tab beside each chat, open in the session's folder.",
      stage: 'Nearly ready',
      missing: 'Not done yet: terminals for sessions on a host.',
    },
    {
      id: 'files',
      name: 'Files',
      what: "The session's files in a tab beside each chat, with what Claude changed in each.",
      stage: 'Early',
      missing: 'Not done yet: opening a file in your editor.',
    },
  ];
}
