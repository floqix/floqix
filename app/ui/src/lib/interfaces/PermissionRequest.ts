import type { PermissionMode } from '../bridge.ts';
import type { AskedQuestion } from './AskedQuestion.ts';
import type { ProposedChange } from './ProposedChange.ts';

// Something Claude waits on you to allow or deny before it goes on, as claude asks for
// it, by claude's ID for the request (id): the tool Claude wants to use, the question to
// put to you, and why claude asks, when it says (reason), such as an ask rule in the
// project's settings. Then what it's about: for a change to a file, what would change in it
// (change), and for anything else its subject, such as a command, a path or what the tool
// was called with. allowLabel is what the button that allows it says, when that isn't Allow
// once, as for one of the app's own tools whose permission holds until you revoke it (see
// ToolPermission). sessionAllowLabel names what allowing it for the rest of the session lets
// Claude do without asking you again, such as "Allow edits to CLAUDE.md this session" or
// "Allow all edits this session", when it can be allowed so; sessionMode is the permission
// mode that switches Claude to, when it does, which the text box's picker then shows, so the
// chat's later messages go in it too. alwaysAllowLabel names what claude offers to allow from
// now on, beyond the session, such as "Always allow Bash(npm test:*) in this project", when it
// offers that.
//
// When Claude asks you questions rather than to allow something (AskUserQuestion), the
// request has them (questions), and question is the first of them. The chat asks them in
// the conversation, at the call that asks them, by its ID (toolUseId), rather than in the
// text box's place (see QuestionStep).
export interface PermissionRequest {
  id: string;
  tool: string;
  question: string;
  reason?: string;
  change?: ProposedChange;
  subject?: string;
  allowLabel?: string;
  sessionAllowLabel?: string;
  sessionMode?: PermissionMode;
  alwaysAllowLabel?: string;
  questions?: AskedQuestion[];
  toolUseId?: string;
}
