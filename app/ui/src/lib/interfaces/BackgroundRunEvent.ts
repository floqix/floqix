import type { ToolStep } from './ToolStep.ts';

// The event that tells the page of a subagent or command in the background of an answer
// the chat has had, which works on after it (see RunEvent): its call as claude says of it
// now (call).
export interface BackgroundRunEvent {
  type: 'background';
  call: ToolStep;
}
