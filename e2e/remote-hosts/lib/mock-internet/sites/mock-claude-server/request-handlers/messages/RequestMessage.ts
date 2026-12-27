// A message of the conversation that claude sends the model (see MessagesRequest): whose it
// is, user or assistant, and its content, a string or blocks (ContentBlock), as the Messages
// API has it.
export interface RequestMessage {
  role: string;
  content: unknown;
}
