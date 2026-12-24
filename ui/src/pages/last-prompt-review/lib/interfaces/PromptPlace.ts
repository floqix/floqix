// Where a message you sent is in the conversation's scrolled content, in px: its top, the
// top and bottom of its bubble, and how wide the bubble is.
export interface PromptPlace {
  top: number;
  bubbleTop: number;
  bubbleBottom: number;
  width: number;
}
