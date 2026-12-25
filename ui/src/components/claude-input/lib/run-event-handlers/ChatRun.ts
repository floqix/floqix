import type { Answer, PermissionRequest, ReportedArtifact, RunEvent, Step, ToolStep } from '@/lib/bridge';

// What a chat does with what comes of its runs, which the handlers of its run events call
// (see RunEventHandlers): ClaudeInput's own functions.
export interface ChatRun {
  // Whether the run with the ID runId is the one Claude works on now.
  isUnderWay: (runId: string) => boolean;
  showStep: (step: Step) => void;
  askFor: (permissions: PermissionRequest[]) => void;
  take: (runId: string, answer: Answer) => void;
  takeUp: (run: Extract<RunEvent, { type: 'run' }>) => void;
  updateBackgroundCall: (call: ToolStep) => void;
  setClaudeBusy: (busy: boolean) => void;
  // All the main process had of the chat's runs has come.
  caughtUp: () => void;
  takeReport: (artifact: ReportedArtifact) => void;
}
