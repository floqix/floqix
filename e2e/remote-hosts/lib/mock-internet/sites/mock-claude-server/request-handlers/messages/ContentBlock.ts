// A block of a message's content, in what claude sends the model (see RequestMessage): of
// type text, with a text, or tool_result, with what a tool came to, among others.
export interface ContentBlock {
  type: string;
  text?: string;
}
