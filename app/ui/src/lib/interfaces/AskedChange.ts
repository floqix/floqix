import type { ProposedChange } from './ProposedChange.ts';

// The change to a file that Claude last asked you to allow in a chat (change), by claude's ID for
// the request (id), as the side panel's Changes tab shows it (see ChangeView), and what came of it
// (state): it waits for your answer ('waiting'), you allowed it ('allowed') or denied it ('denied'),
// or Claude stopped before it had your answer ('stopped'), as when you stopped it, or its turn
// ended in an error.
export interface AskedChange {
  id: string;
  change: ProposedChange;
  state: string;
}
