// A call Claude makes to a tool, as every handler of one gets it: the tool's kind (see
// ToolKinds), and what Claude called it with. Each kind's own input extends it with the
// fields that kind keeps.
import type { ToolStep } from '../../../../../../../lib/bridge.ts';
import type { ToolInput } from '../../../../../../../lib/interfaces/ToolInput.ts';

export class ToolCallInput {
  readonly kind: ToolStep['kind'];
  readonly input: ToolInput;

  constructor(kind: ToolStep['kind'], input: ToolInput) {
    this.kind = kind;
    this.input = input;
  }
}
