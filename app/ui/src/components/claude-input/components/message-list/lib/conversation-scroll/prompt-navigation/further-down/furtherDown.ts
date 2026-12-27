// What there is further down the conversation from where you're reading, for the bar over
// it (LastPromptBar): another message you sent (MessageFurtherDown), only the rest of it,
// down to its end (EndFurtherDown), or nothing, at the end (NothingFurtherDown). Each says
// whether the bar's next arrow goes anywhere, and what that arrow is called.
export abstract class FurtherDown {
  // Whether there's somewhere further down to go.
  abstract readonly leadsOn: boolean;
  // The next arrow's label and tooltip.
  abstract readonly nextLabel: string;
}
