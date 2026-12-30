import type { CheckCircle } from '@mynaui/icons-react';
import { AgeWords } from '@/lib/ageWords';
import type { SkillCopy } from '../interfaces/SkillCopy';

// How a project's copy of a skill is, the same in every demo: the same as the skill
// (SyncedState); out of sync, as the skill has changed since (OlderCopyState), the copy was
// changed in the project (EditedCopyState), or there's none (NoCopyState); one that couldn't be
// made (CouldntSyncState); on its way (SyncingState); being compared (CheckingState); or on a
// host that the app can't reach (OfflineState). CopyStates has one of each.
export abstract class CopyState {
  // The state in a word or two, which every demo says or has screen readers say.
  abstract readonly label: string;

  // Its icon and the icon's colour, so the colour is never the only sign.
  abstract readonly Icon: typeof CheckCircle;
  abstract readonly iconTone: string;

  // The colour of its label, which stands out only for what needs you.
  readonly labelTone: string = 'text-muted-foreground';

  // What comes between its label and its note.
  readonly separator: string = ' · ';

  // Whether a resync would do something for it, and what the button that does so says.
  readonly needsResync: boolean = false;
  readonly action: string = 'Resync';

  // What's wrong, beyond the skill having changed since, or '' for nothing.
  readonly reason: string = '';

  // Whether something is going on, which a spinner shows.
  readonly busy: boolean = false;

  // What more there is to say of copy, after the label, or '' for nothing.
  abstract note(copy: SkillCopy): string;

  // What to say of copy on its own, where the icon already says the state: the note, as in "Last
  // synced 6d ago", or the state where there's no more to say.
  alone(copy: SkillCopy) {
    const note = this.note(copy);
    return note ? note.charAt(0).toUpperCase() + note.slice(1) : this.label;
  }

  // How long ago copy was synced, such as "6d ago".
  protected static age(copy: SkillCopy) {
    return AgeWords.inWords(Date.now() - (copy.syncedAt ?? Date.now()));
  }
}
