import { ClaudesPart } from './claudesPart.ts';

// A task of yours whose words Claude changed.
export class ChangedByClaude extends ClaudesPart {
  readonly did = 'changed';
}
