import { useRef } from 'react';
import { ChangeNotifier } from '@/lib/changeNotifier';

// Whether a task's page shows the names of the skills, MCP servers and plugins its project
// gives Claude, under the project, or has folded them away into the line beside it (see
// ProjectField). They show until you fold them away, which is remembered between runs, for
// every task and project, in the page's localStorage.
//
// Each page has one, made by useCustomizationsFold.
export class CustomizationsFold {
  // Where it's kept: "false" once they're folded away.
  private static readonly KEY = 'task-customizations-open';

  private open = localStorage.getItem(CustomizationsFold.KEY) !== 'false';
  private readonly changes = new ChangeNotifier();

  // The fold of the page that calls it, made once for it, folded or not as it was left,
  // which draws the page again each time it folds or opens.
  static useCustomizationsFold() {
    const made = useRef<CustomizationsFold | null>(null);
    made.current ??= new CustomizationsFold();
    const fold = made.current;
    ChangeNotifier.useChanges(fold.changes);
    return fold;
  }

  // Whether the names show.
  isOpen() {
    return this.open;
  }

  // Folds the names away, or brings them back.
  readonly toggle = () => {
    this.open = !this.open;
    localStorage.setItem(CustomizationsFold.KEY, String(this.open));
    this.changes.notify();
  };
}
