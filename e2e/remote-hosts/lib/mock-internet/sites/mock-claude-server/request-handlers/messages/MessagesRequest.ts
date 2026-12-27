import type { RequestMessage } from './RequestMessage.ts';

// What claude sends the model (see MessagesRequestHandler), of the Messages API's request: the
// model's name, and the conversation so far.
export interface MessagesRequest {
  model: string;
  messages: RequestMessage[];
}
