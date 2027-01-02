// An image opened large in a chat (see openImage in ClaudeInput.tsx): its name and its URL,
// which stay while its dialog closes, so it fades out whole, and whether the dialog is open.
export interface OpenedImage {
  name: string;
  url: string;
  open: boolean;
}
