// A commit, pull request or preview Claude reported.
import type { RunEvent } from '@/lib/bridge';
import { RunEventHandler } from '../runEventHandler';

type ArtifactRunEvent = Extract<RunEvent, { type: 'artifact' }>;

export class ArtifactRunEventHandler extends RunEventHandler<ArtifactRunEvent> {
  isMatch(given: RunEvent): given is ArtifactRunEvent {
    return given.type === 'artifact';
  }

  handle(given: ArtifactRunEvent) {
    this.chat.takeReport(given.artifact);
  }
}
