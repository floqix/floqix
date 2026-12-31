import type { ProjectCopy } from '../../components/skills-page/lib/project-copies/interfaces/ProjectCopy.ts';

// How a project's copy of something you've added is: the same as yours (SyncedCopyState); out of
// sync, as yours has changed since (OlderCopyState), the copy was changed in the project
// (EditedCopyState), or there's none (MissingCopyState); one that couldn't be synced
// (FailedCopyState), or that can't be made at all (UncopiableCopyState); one that Floqix can't tell,
// as it can't reach the project's host (OfflineCopyState), that host needs an update
// (OutdatedHostCopyState), or the project's folder isn't there (NoFolderCopyState); none, as you've
// turned it off in the project (OffCopyState); or, on the page alone, one that's being checked
// (CheckingCopyState) or synced (SyncingCopyState). OutOfSyncCopyState and ProblemCopyState are what
// several of them have in common. CopyStates has one of each.
//
// The main process tells the page of a copy with its state as text (see CheckedCopy), so Node runs
// this too, and finds our files by their paths, with .ts. The icon of each is in the page alone
// (see CopyStateIcon), as it's React's.
export abstract class CopyState {
  // The state as a CheckedCopy's state has it, such as edited.
  abstract readonly text: string;

  // The state in a word or two, as the page says it.
  abstract readonly label: string;

  // The colour of its label, which stands out only for what needs you. Kept whole for Tailwind to
  // find.
  readonly labelTone: string = 'text-muted-foreground';

  // What comes between its label and its note.
  readonly separator: string = ' · ';

  // Whether a resync would put it right, and what the button for that says.
  readonly needsResync: boolean = false;
  readonly action: string = 'Resync';

  // Whether Floqix is at work on it, which a spinner shows.
  readonly busy: boolean = false;

  // What's wrong with copy, or what to do about it, beyond what its label and its time say, for a
  // line of its own, or '' for nothing.
  reason(_copy: ProjectCopy) {
    return '';
  }

  // What to say of copy after the label, on the same line: its reason, or else how long ago it was
  // last synced (age, such as "6d ago", or '' where nobody knows), or '' for nothing.
  note(copy: ProjectCopy, age: string) {
    const reason = this.reason(copy);
    if (reason) return `${reason[0].toLowerCase()}${reason.slice(1)}`;
    return age && `last synced ${age}`;
  }
}
