// What claude sends the model (see MessagesRequestHandler), of the Messages API's request: the
// model's name, and the conversation so far, each message's content a string or blocks, of
// which those of type text have a text, and those of type tool_result what a tool came to.
export interface MessagesRequest {
  model: string;
  messages: { role: 'user' | 'assistant'; content: string | { type: string; text?: string }[] }[];
}
