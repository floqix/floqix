import type { RefCallback } from 'react';
import type { Answer } from '../../../permission-diff-review/lib/interfaces/PromptedChatProps.ts';
import type { DemoSession } from '../demo-session/demoSession.ts';
import type { SidePanelTab } from './PanelState.ts';

// What an option draws at the right of the chat from: the session, and what takes each thing you
// do there. diffFocusRef gets what the focus goes to as you open the diff.
export interface PanelsProps {
  session: DemoSession;
  diffFocusRef: RefCallback<HTMLElement>;
  onAnswer: (answer: Answer) => void;
  onDiffClose: () => void;
  onTabPick: (tab: SidePanelTab) => void;
  onPreviewToggle: () => void;
  onToggle: () => void;
}
