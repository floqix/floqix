// Runs in the main process (see the top of main.ts): a change wasn't compared with its file as
// the file doesn't hold text (see UncomparedReason).
import { UncomparedReason } from './uncomparedReason.main.ts';
import type { ToolInput } from '../../../../../../../../lib/interfaces/ToolInput.ts';

export class NotTextFile extends UncomparedReason {
  reason(_input: ToolInput, name: string) {
    return `${name} isn't a text file now`;
  }
}
