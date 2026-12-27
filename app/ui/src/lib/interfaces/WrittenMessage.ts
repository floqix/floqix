import type { SentFile } from './SentFile.ts';

// A message as you write it in a chat's text box: its text and the files you attached to it.
// Code that reads only these, such as what gives a message back to the text box, takes this
// rather than a whole QueuedMessage (see MessageToQueue).
export interface WrittenMessage {
  text: string;
  files: SentFile[];
}
