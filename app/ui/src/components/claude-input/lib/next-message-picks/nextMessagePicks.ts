import type { Draft } from '@/lib/interfaces/Draft';
import type { MessagePicks } from '@/lib/interfaces/MessagePicks';
import { SavedModelPick } from '@/lib/savedModelPick';
import { LastPermissionMode } from './lastPermissionMode';
import { StartingPick } from './startingPick';

// What a chat's next message goes with: the permission mode, and the model and effort
// level (pick), which the text box shows and lets you pick, and which a message the chat
// sends by itself goes with too, as when it asks Claude to pick up a task. The permission
// mode and the model picked are remembered, for the next chat to start with, even in a later
// run of the app. An effort level picked holds for its chat alone, as one set with /effort
// does, and the next chat starts at the default one: the one set in the app, or else the one
// Claude Code's settings give.
export class NextMessagePicks {
  // The ones picked in the chat's text box, as the chat has kept what's in it (kept), or,
  // until it has kept any, those that a new chat starts with. A pick kept before it left out
  // what it left to Claude Code's settings is read as SavedModelPick says.
  static of(kept?: Draft): MessagePicks {
    return { permissionMode: kept?.permissionMode ?? LastPermissionMode.starting(), pick: kept?.pick ? SavedModelPick.of(kept.pick) : StartingPick.kept() };
  }

  // Those that a fork of a chat starts with: the model and effort level picked in the chat's
  // text box (kept), as Claude goes on with its conversation, and the permission mode that a
  // new chat starts in.
  static ofFork(kept?: Draft): MessagePicks {
    return { permissionMode: LastPermissionMode.starting(), pick: NextMessagePicks.of(kept).pick };
  }

  // Remembers the permission mode you've picked in a chat.
  static rememberPermissionMode(mode: string) {
    LastPermissionMode.remember(mode);
  }

  // Remembers the model you've picked in a chat (left out for Default).
  static rememberModel(model?: string) {
    StartingPick.keepModel(model);
  }

  // The effort level set in the app as the default for new chats, or undefined while that's
  // left to Claude Code's settings.
  static defaultEffort() {
    return StartingPick.kept().effort;
  }

  // Sets the effort level that new chats start at from now on, or when it's left out, leaves it
  // to Claude Code's settings. A chat that has a message already keeps its own (see
  // TextBoxContents.followDefaultEffort).
  static setDefaultEffort(effort?: string) {
    StartingPick.keepEffort(effort);
  }
}
