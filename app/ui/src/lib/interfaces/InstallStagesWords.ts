import type { InstallStageWords } from './InstallStageWords.ts';

// The lines of each stage of installing Claude Code, by the stage (see InstallStage, and
// InstallSteps).
export interface InstallStagesWords {
  installer: InstallStageWords;
  'claude-code': InstallStageWords;
  'set-up': InstallStageWords;
}
