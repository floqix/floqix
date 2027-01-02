// Runs in the main process (see the top of main.ts): a change wasn't compared with its file as
// the file is too big to (see UncomparedReason).
import { UncomparedReason } from './uncomparedReason.main.ts';
import type { ToolInput } from '../../../../../../../../lib/interfaces/ToolInput.ts';

export class TooBigFile extends UncomparedReason {
  reason(_input: ToolInput, name: string) {
    return `${name} is too big to compare`;
  }
}
