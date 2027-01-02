// Runs in the main process (see the top of main.ts): a change wasn't compared with its file as
// the app couldn't read the file, wherever it is (see UncomparedReason).
import type { Host } from '../../../../../../../../lib/bridge.ts';
import { UncomparedReason } from './uncomparedReason.main.ts';
import type { ToolInput } from '../../../../../../../../lib/interfaces/ToolInput.ts';

export class UnreadFile extends UncomparedReason {
  reason(_input: ToolInput, name: string, host?: Host) {
    return `The app couldn't read ${name}${host ? ` on ${host.name}` : ''} to compare`;
  }
}
