import type { Draft } from '@/lib/interfaces/Draft';
import { startingPermissionMode } from '../components/text-box/components/permission-mode-picker/PermissionModePicker';
import { LastPick } from './lastPick';

// What a chat's next message goes with: the permission mode, and the model and effort
// level (pick), which the text box shows and lets you pick, and which a message the chat
// sends by itself goes with too, as when it asks Claude to pick up a task.
export class NextMessagePicks {
  // The ones picked in the chat's text box, as the chat has kept what's in it (kept), or,
  // until it has kept any, those last picked in any chat (see startingPermissionMode and
  // LastPick), as a new chat starts with.
  static of(kept: Draft | undefined): Pick<Draft, 'permissionMode' | 'pick'> {
    return { permissionMode: kept?.permissionMode ?? startingPermissionMode(), pick: kept?.pick ?? LastPick.starting() };
  }
}
