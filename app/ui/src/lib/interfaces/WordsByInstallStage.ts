import type { InstallStageWords } from './InstallStageWords.ts';

// How each stage of installing Claude Code on a host reads as a step (see InstallStage and
// InstallSteps): Anthropic's installer, Claude Code itself, and setting up the claude
// command.
export interface WordsByInstallStage {
  installer: InstallStageWords;
  'claude-code': InstallStageWords;
  'set-up': InstallStageWords;
}
