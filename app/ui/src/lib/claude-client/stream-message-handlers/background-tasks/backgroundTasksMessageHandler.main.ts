// Takes in the list of what claude runs in the background, which it prints each time that
// changes. BackgroundTaskTracker has read the list itself.
import { StreamMessageHandler } from '../streamMessageHandler.main.ts';
import type { StreamMessageInput } from '../streamMessageInput.main.ts';

export class BackgroundTasksMessageHandler extends StreamMessageHandler {
  isMatch(given: StreamMessageInput) {
    return given.isSystem('background_tasks_changed');
  }

  handle() {
    this.listener.backgroundTasksChanged?.();
  }
}
