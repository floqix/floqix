import type { SampleFeature } from './SampleFeature';

// The features in development every demo lists, only as examples: what the README lists
// as not built yet. Board is the one whose switch shows in the demos' sidebar, where a
// Board row comes in once it's on, as a feature you turn on would come into view.
export class SampleFeatures {
  // The name of the Settings tab they're listed in.
  static readonly TAB = 'In development';

  static readonly BOARD = 'board';

  static readonly ALL: readonly SampleFeature[] = [
    {
      id: SampleFeatures.BOARD,
      name: 'Board',
      what: 'Your sessions on a board, in a column for each status: working, waiting on you and done.',
    },
    {
      id: 'terminal',
      name: 'Terminal',
      what: "A terminal in a tab beside each chat, open in the session's folder.",
    },
    {
      id: 'files',
      name: 'Files',
      what: "The session's files in a tab beside each chat, with what Claude changed in each.",
    },
  ];
}
