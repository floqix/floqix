import type { ShownPage } from './ShownPage.ts';

// A press of a key or a mouse button, as the hang log has it (see PageHangLog), with nothing of
// yours, such as a name or what you type: which key it was, left out for a mouse button (key, see
// PressedKey); what it was on (item, element and area, see PressedElement); and what the panel
// showed then, left out until the sessions are read (shown).
export interface Press {
  key?: string;
  item?: string;
  element: string;
  area?: string;
  shown?: ShownPage;
}
