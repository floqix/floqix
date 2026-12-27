import type { ChatMessage, ReportedArtifact } from '../bridge.ts';
import type { ForkPoint } from './ForkPoint.ts';
import type { ContextReading } from './ContextReading.ts';
import type { QueuedMessage } from './QueuedMessage.ts';

// A chat's conversation, as ClaudeInput hands it over to be saved: its messages;
// sessionId, claude's ID for the conversation, so the next message continues it, left
// out before the first answer (and saved as null before it was left out, which
// SessionStore.load reads back as missing); forkFrom, in a chat forked from another's (see fork in
// ClaudeInput.tsx), where its first message starts its session from, until it has one of
// its own; context, how full its context window was after the last answer; skills,
// the skills installed in its session from the + menu (see AddMenu), by their folders, in
// the order they were installed, which Claude gets once the conversation is saved with
// them (see TabClaudeManager.installSkills); artifacts, what Claude made in it and reported, such
// as its commits, the first report first (see ChatArtifacts in
// src/components/claude-input/lib/chatArtifacts.ts); atWork, whether
// Claude was at work on it, on a turn or on work in the background, so the app knows it
// was closed on that work when it reopens (see SessionStore.load); and queue, the
// messages that waited their turn, which wait again when the app reopens (see nextGoes
// in src/components/claude-input/ClaudeInput.tsx).
export interface Chat {
  messages: ChatMessage[];
  sessionId?: string;
  forkFrom?: ForkPoint;
  context?: ContextReading;
  skills?: string[];
  artifacts?: ReportedArtifact[];
  atWork?: boolean;
  queue?: QueuedMessage[];
}
