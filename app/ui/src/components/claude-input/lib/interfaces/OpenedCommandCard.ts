// The card of a command in the background (see openCommand in ClaudeInput.tsx): the
// command's ID, which stays while the card closes, so it fades out whole, and whether it's
// open.
export interface OpenedCommandCard {
  id: string;
  open: boolean;
}
