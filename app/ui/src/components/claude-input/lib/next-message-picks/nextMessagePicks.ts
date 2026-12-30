import type { Draft } from '@/lib/interfaces/Draft';
import type { MessagePicks } from '@/lib/interfaces/MessagePicks';
import { SavedModelPick } from '@/lib/savedModelPick';
import { LastPermissionMode } from './lastPermissionMode';
import { LastPick } from './lastPick';

// What a chat's next message goes with: the permission mode, and the model and effort
// level (pick), which the text box shows and lets you pick, and which a message the chat
// sends by itself goes with too, as when it asks Claude to pick up a task. Each one picked
// is remembered, for the next chat to start with, even in a later run of the app.
export class NextMessagePicks {
  // The ones picked in the chat's text box, as the chat has kept what's in it (kept), or,
  // until it has kept any, those last picked in any chat, as a new chat starts with. A pick
  // kept before it left out what it left to Claude Code's settings is read as SavedModelPick
  // says.
  static of(kept?: Draft): MessagePicks {
    return { permissionMode: kept?.permissionMode ?? LastPermissionMode.starting(), pick: kept?.pick ? SavedModelPick.of(kept.pick) : LastPick.starting() };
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

  // Remembers the model you've picked in a chat (left out for Default), and leaves the effort
  // level as it was.
  static rememberModel(model?: string) {
    LastPick.rememberModel(model);
  }

  // Remembers the effort level you've picked in a chat, and leaves the model as it was.
  static rememberEffort(effort: string) {
    LastPick.rememberEffort(effort);
  }
}
