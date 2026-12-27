// A call Claude makes to a tool, as every handler of one gets it: the tool's kind (see
// ToolKinds), and what Claude called it with. Each kind's own input extends it with the
// fields that kind keeps.
import type { ToolStep } from '../../../../../../../lib/bridge.ts';

export class ToolCallInput {
  readonly kind: ToolStep['kind'];
  readonly input: Record<string, unknown>;

  constructor(kind: ToolStep['kind'], input: Record<string, unknown>) {
    this.kind = kind;
    this.input = input;
  }
}
