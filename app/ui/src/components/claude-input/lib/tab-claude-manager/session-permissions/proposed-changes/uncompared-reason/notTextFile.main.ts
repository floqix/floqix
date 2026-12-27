// Runs in the main process (see the top of main.ts): a change wasn't compared with its file as
// the file doesn't hold text (see UncomparedReason).
import { UncomparedReason } from './uncomparedReason.main.ts';

export class NotTextFile extends UncomparedReason {
  reason(_input: Record<string, unknown>, name: string) {
    return `${name} isn't a text file now`;
  }
}
