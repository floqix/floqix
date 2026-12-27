// The conversation claude keeps for a chat, which a tab's next message goes on with. A tab
// whose chat has one keeps working in the folder it began in when its project's folder
// changes, and one whose chat has none yet doesn't (see Sessions.saveProjectSettings). Its
// tests run it in Node, which finds our files by their paths, with .ts.
import type { Chat } from '../../../../lib/bridge.ts';

export class ClaudeConversation {
  // Whether chat, as it was last saved, or undefined while nothing of it is, has one: the
  // one claude has named (sessionId), one that its next message starts from, as in a fork or
  // after a rollback (forkFrom), or one that Claude is at work on, which claude names as it
  // answers (atWork). A message that waits its turn, or that Claude couldn't start on, has
  // begun none.
  static isIn(chat?: Chat) {
    return Boolean(chat?.sessionId ?? chat?.forkFrom ?? chat?.atWork);
  }
}
