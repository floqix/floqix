import type { ChatMessage } from '../bridge.ts';
import type { ForkPoint } from './ForkPoint.ts';
import type { ContextReading } from './ContextReading.ts';

// A chat's conversation, as ClaudeInput hands it over to be saved: its messages;
// sessionId, claude's ID for the conversation, so the next message continues it, or null
// before the first answer; forkFrom, in a chat forked from another's (see fork in
// ClaudeInput.tsx), where its first message starts its session from, until it has one of
// its own; context, how full its context window was after the last answer; and skills,
// the skills installed in its session from the + menu (see AddMenu), by their folders, in
// the order they were installed, which Claude gets once the conversation is saved with
// them (see SessionSkills in src/components/claude-input/lib/sessionSkills.main.ts).
export interface Chat {
  messages: ChatMessage[];
  sessionId: string | null;
  forkFrom?: ForkPoint;
  context?: ContextReading;
  skills?: string[];
}
