import type { OutputConfig } from './OutputConfig.ts';
import type { RequestMessage } from './RequestMessage.ts';

// What claude sends the model (see MessagesRequestHandler), of the Messages API's request: the
// model's name, the conversation so far, how the model is to reply, and whether its reply is to
// stream.
export interface MessagesRequest {
  model: string;
  messages: RequestMessage[];
  output_config?: OutputConfig;
  stream?: boolean;
}
