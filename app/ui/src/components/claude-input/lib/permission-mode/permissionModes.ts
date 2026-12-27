// Its imports come by their path, with their extension, so that the main process and the
// tests, which Node runs, can load it as the page does.
import { AcceptEditsMode } from './acceptEditsMode.ts';
import { AutoMode } from './autoMode.ts';
import { BypassPermissionsMode } from './bypassPermissionsMode.ts';
import { DontAskMode } from './dontAskMode.ts';
import { ManualMode } from './manualMode.ts';
import type { PermissionMode } from './permissionMode.ts';

// Every permission mode a message can be sent in (see PermissionMode), in the picker's order,
// and the one each text names.
export class PermissionModes {
  // Claude Code's own default, which a chat starts in before anything is picked.
  static readonly MANUAL = new ManualMode();

  static readonly ALL: PermissionMode[] = [new AutoMode(), PermissionModes.MANUAL, new AcceptEditsMode(), new DontAskMode(), new BypassPermissionsMode()];

  // The mode whose text is text, or Manual when no mode's is.
  static of(text: string) {
    return PermissionModes.find(text) ?? PermissionModes.MANUAL;
  }

  // The mode whose text is text, or undefined when no mode's is.
  static find(text: string) {
    return PermissionModes.ALL.find((mode) => mode.text === text);
  }

  // The mode claude names name, by its own name for it or by ours, or undefined when it's
  // none of these, such as Plan.
  static ofClaudeName(name: string) {
    return PermissionModes.ALL.find((mode) => mode.claudeName === name || mode.text === name);
  }
}
