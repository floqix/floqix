import type { SlashCommand } from '@/lib/bridge';
import { CustomizationsState } from './customizationsState';

// What Claude would have in a session on a task, while it can't be read, as while the
// project's host is offline (see CustomizationsState).
export class UnreadableCustomizations extends CustomizationsState {
  skills(): SlashCommand[] {
    return [];
  }

  skillsKey() {
    return 'unreadable';
  }
}
