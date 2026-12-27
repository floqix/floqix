import type { SlashCommand } from '@/lib/bridge';
import { CustomizationsState } from './customizationsState';

// What Claude would have in a session on a task, while it's read for the first time (see
// CustomizationsState).
export class LoadingCustomizations extends CustomizationsState {
  skills(): SlashCommand[] {
    return [];
  }

  skillsKey() {
    return 'loading';
  }
}
