import type { CheckCircle } from '@mynaui/icons-react';
import { AgeWords } from '@/lib/ageWords';
import type { ProjectCopy } from '../interfaces/ProjectCopy';

// How a project's copy of a skill, an MCP server or a plugin is, in the words and with the icons of
// the design review of a skill's sync status: the same as what it was copied from (SyncedState), out
// of sync (OutOfSyncState), one that couldn't be made (CouldntSyncState), on its way (SyncingState),
// or on a host that the app can't reach (OfflineState). CopyStates has one of each.
export abstract class CopyState {
  abstract readonly label: string;

  // Its icon and the icon's colour, so that the colour is never the only sign.
  abstract readonly Icon: typeof CheckCircle;
  abstract readonly iconTone: string;

  // The colour of its label, which stands out only for what needs you.
  readonly labelTone: string = 'text-muted-foreground';

  // What comes between its label and its note.
  readonly separator: string = ' · ';

  // What the button that puts it right says, or '' where there's nothing to put right.
  readonly action: string = '';

  // Whether it's under way, which a spinner shows.
  readonly busy: boolean = false;

  // What more there is to say of copy, after the label, or '' for nothing.
  abstract note(copy: ProjectCopy): string;

  // How long ago copy was synced, such as "6d ago".
  protected static age(copy: ProjectCopy) {
    return AgeWords.inWords(Date.now() - (copy.syncedAt ?? Date.now()));
  }
}
