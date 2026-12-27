import { ChatChevronTone } from './chatChevronTone';
import type { ChevronTone } from './chevronTone';
import { InheritedChevronTone } from './inheritedChevronTone';
import { MutedChevronTone } from './mutedChevronTone';

// One of each ChevronTone, for what draws a CollapseChevron to name its colour, as in
// <CollapseChevron tone={ChevronTones.MUTED}>.
export class ChevronTones {
  static readonly INHERITED: ChevronTone = new InheritedChevronTone();
  static readonly MUTED: ChevronTone = new MutedChevronTone();
  static readonly CHAT: ChevronTone = new ChatChevronTone();
}
