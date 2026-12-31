import type { SlashCommand } from '@/lib/bridge';

// Where reading what Claude would have in a session on a task stands, for its page (see
// CustomizationStore): still loading (LoadingCustomizations), unreadable, as while the
// project's host is offline (UnreadableCustomizations), or read (ReadCustomizations).
export abstract class CustomizationsState {
  // The skills the description can name, or none while they aren't known.
  abstract skills(): SlashCommand[];

  // A key that changes whenever the skills do, to write the description's chips again by.
  abstract skillsKey(): string;
}
