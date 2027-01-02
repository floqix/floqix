import type { Interaction } from '../../../lib/interfaces/Interaction.ts';
import type { FoundHang } from '../page-hangs/FoundHang.ts';

// A hang of the page (see FoundHang), with what the time of the click or the key that waited
// went on.
export interface PageHang extends FoundHang {
  interaction?: Interaction;
}
