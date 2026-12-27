import { InstallStage } from './installStage.ts';

// Downloading Claude Code and verifying its checksum (see InstallStage).
export class ClaudeCodeStage extends InstallStage {
  readonly text = 'claude-code';
  readonly pending = 'Download Claude Code and verify its checksum';
  readonly running = 'Downloading Claude Code and verifying its checksum';
  readonly done = 'Downloaded Claude Code and verified its checksum';
}
