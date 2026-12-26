import type { SampleChange } from './interfaces/SampleChange.ts';

// How the app names a change Claude asks to make (sample): the file by its path from the
// project's folder, and whether it's there yet, which the app knows once it has compared. When
// it couldn't, it says write, as it does now.
export class PromptWords {
  // The question the permission prompt puts to you.
  static question({ action, path }: SampleChange) {
    switch (action) {
      case 'create':
        return `Do you want to create ${path}?`;
      case 'write':
        return `Do you want to write ${path}?`;
      default:
        return `Do you want to make this edit to ${path}?`;
    }
  }

  // What comes before the file's path in the conversation while the change waits for you.
  static wish({ action }: SampleChange) {
    return `Wants to ${action}`;
  }
}
