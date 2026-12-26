// What's at the right of the chat, as an option lays it out: the side panel, and the diff in a
// column of its own (diff), each open or closed, with its width in px; and whether the side
// panel's button is there (toggle).
export interface PanelLayout {
  sidePanel: { open: boolean; width: number };
  diff: { open: boolean; width: number };
  toggle: boolean;
}
