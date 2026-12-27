// A block of a message's content, in claude's stream-json, by its kind (type): what Claude
// wrote (TextBlock), a summary of its thinking (ThinkingBlock) or a tool call (ToolUseBlock),
// in one of Claude's messages; a tool's result (ToolResultBlock), in one claude sends back to
// it; and an image (ImageBlock), in one sent to Claude. Each kind is an interface that extends
// this one, with the fields the app reads or writes.
export interface ContentBlock {
  type: string;
}
