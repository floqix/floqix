import { CopyStates } from './copy-state/copyStates';
import type { SyncSummary } from './syncSummary';

// The words that the demos share, so that each says the same thing the same way.
export class SyncWords {
  // How many projects, such as "1 project" or "4 projects".
  static projects(count: number) {
    return count === 1 ? '1 project' : `${count} projects`;
  }

  // The button that resyncs count projects at once.
  static resync(count: number) {
    return `Resync ${SyncWords.projects(count)}`;
  }

  // The button that resyncs every project that needs it, or tries again those that all failed.
  static resyncAll(summary: SyncSummary) {
    return summary.failed().length === summary.due().length ? 'Try again' : SyncWords.resync(summary.due().length);
  }

  // How many of the projects are out of sync, as a sentence without its full stop.
  static outOfSync(count: number, total: number) {
    if (count === total) return total === 1 ? 'Your project is out of sync' : `All ${SyncWords.projects(total)} are out of sync`;
    return `${count} of ${SyncWords.projects(total)} ${count === 1 ? 'is' : 'are'} out of sync`;
  }

  // How a skill's copies are, taken together (summary), as a sentence without its full stop.
  static headline(summary: SyncSummary) {
    const [due, failed, total] = [summary.due().length, summary.failed().length, summary.total()];
    if (summary.busy()) {
      const count = SyncWords.projects(summary.underWay().length);
      return summary.state() === CopyStates.CHECKING ? `Checking ${count}…` : `Syncing to ${count}…`;
    }
    if (failed > 0 && failed === due) return `Couldn't sync to ${SyncWords.projects(failed)}`;
    if (due > 0) return SyncWords.outOfSync(due, total);
    if (summary.offline().length > 0) return `Synced to ${SyncWords.projects(summary.synced().length)}, ${summary.offline().length} offline`;
    return total === 1 ? 'Synced to your project' : `Synced to all ${SyncWords.projects(total)}`;
  }

  // Names, all of them while there are no more than shown, and otherwise the first of them and
  // how many more there are: "storefront, mobile-app, and 7 more".
  static names(names: string[], shown = names.length) {
    const listed = names.length > shown ? [...names.slice(0, shown - 1), `${names.length - shown + 1} more`] : names;
    if (listed.length < 3) return listed.join(' and ');
    return `${listed.slice(0, -1).join(', ')}, and ${listed[listed.length - 1]}`;
  }

  // What came of resyncing skill, for screen readers: the projects it was synced to, and those
  // it couldn't be.
  static result(skill: string, synced: string[], failed: string[]) {
    const did = synced.length > 0 ? `Synced ${skill} to ${synced.length > 3 ? SyncWords.projects(synced.length) : SyncWords.names(synced)}.` : '';
    const didNot = failed.length > 0 ? `Couldn't sync it to ${SyncWords.names(failed)}: Floqix can't write to its folder.` : '';
    return [did, didNot].filter(Boolean).join(' ');
  }
}
