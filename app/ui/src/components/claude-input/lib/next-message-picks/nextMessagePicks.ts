import type { PermissionMode } from '@/lib/bridge';
import type { Draft } from '@/lib/interfaces/Draft';
import type { MessagePicks } from '@/lib/interfaces/MessagePicks';
import { LastPermissionMode } from './lastPermissionMode';
import { LastPick } from './lastPick';

// What a chat's next message goes with: the permission mode, and the model and effort
// level (pick), which the text box shows and lets you pick, and which a message the chat
// sends by itself goes with too, as when it asks Claude to pick up a task. Each one picked
// is remembered, for the next chat to start with, even in a later run of the app.
export class NextMessagePicks {
  // The ones picked in the chat's text box, as the chat has kept what's in it (kept), or,
  // until it has kept any, those last picked in any chat, as a new chat starts with.
  static of(kept?: Draft): MessagePicks {
    return { permissionMode: kept?.permissionMode ?? LastPermissionMode.starting(), pick: kept?.pick ?? LastPick.starting() };
  }

  // Remembers the permission mode you've picked in a chat.
  static rememberPermissionMode(mode: PermissionMode) {
    LastPermissionMode.remember(mode);
  }

  // Remembers the model you've picked in a chat (null for Default), and leaves the effort
  // level as it was.
  static rememberModel(model: string | null) {
    LastPick.rememberModel(model);
  }

  // Remembers the effort level you've picked in a chat, and leaves the model as it was.
  static rememberEffort(effort: string) {
    LastPick.rememberEffort(effort);
  }
}
