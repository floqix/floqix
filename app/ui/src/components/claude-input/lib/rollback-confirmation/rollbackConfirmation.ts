import { useState } from 'react';
import type { Host, RollbackPreview } from '@/lib/bridge';
import { BridgeRequest } from '../bridgeRequest';
import type { AskedRollback } from './interfaces/AskedRollback';
import type { RollbackCheckpoint } from './interfaces/RollbackCheckpoint';
import { LatestAsk } from './latestAsk';

// The confirmation of a chat's rollback (see RollbackDialog, which shows it), from when you
// ask for one until it's done or you cancel it: which rollback you asked for, what the main
// process says it would do to the files, and having the main process do its part. What the
// chat itself drops is the chat's to do (see rollBack in ClaudeInput.tsx).
export class RollbackConfirmation {
  // The rollback you've asked for, while there's one, as of this render.
  private readonly asked?: AskedRollback;
  private readonly setAsked: ReturnType<typeof useState<AskedRollback>>[1];
  // Which ask for one is the latest, so what the main process says of an earlier one that
  // you closed goes nowhere.
  private readonly asks: LatestAsk;

  private constructor(asked: RollbackConfirmation['asked'], setAsked: RollbackConfirmation['setAsked'], asks: LatestAsk) {
    this.asked = asked;
    this.setAsked = setAsked;
    this.asks = asks;
  }

  // The confirmation of the chat that calls it, as it is in this render.
  static useRollbackConfirmation() {
    const [asked, setAsked] = useState<AskedRollback>();
    return new RollbackConfirmation(asked, setAsked, LatestAsk.useLatestAsk());
  }

  isOpen() {
    return this.asked !== undefined;
  }

  // What the rollback would do to the files, once the main process has said.
  preview() {
    return this.asked?.preview;
  }

  // Whether the rollback is under way.
  isBusy() {
    return this.asked?.busy ?? false;
  }

  // What kept the rollback from happening.
  error() {
    return this.asked?.error;
  }

  // The place in the conversation of the answer to roll back to before, once you can
  // confirm it: the main process has said what it would do, and it isn't under way.
  confirmable() {
    return this.asked?.preview && !this.asked.busy ? this.asked.index : undefined;
  }

  // Opens for a rollback to before the answer at index, and asks the main process what it
  // would do to the files, from claude's checkpoint (see RollbackCheckpoint). On a host, the
  // files are left as they are, as the app can't restore them there yet, and it says so.
  async ask(index: number, { messageId, sessionId, cwd }: RollbackCheckpoint, host?: Host) {
    const ask = this.asks.newAsk();
    this.setAsked({ index, busy: false });
    let preview: RollbackPreview = { unavailable: 'Claude has no session to restore them from' };
    if (host) preview = { unavailable: `they're on ${host.name}, where the app can't restore files yet` };
    else if (sessionId) {
      preview = await BridgeRequest.answer(
        () => window.claude.previewRollback({ sessionId, messageId, cwd: cwd ?? null }),
        (unavailable): RollbackPreview => ({ unavailable }),
      );
    }
    if (!this.asks.isLatest(ask)) return;
    this.setAsked((now) => (now?.index === index ? { ...now, preview } : now));
  }

  // Closes, as you cancel it, unless the rollback is under way.
  cancel() {
    this.setAsked((now) => (now?.busy ? now : undefined));
  }

  // Says why the rollback can't happen (error).
  refuse(error: string) {
    if (this.asked) this.setAsked({ ...this.asked, error });
  }

  // Has the main process do its part of the rollback you confirmed in the tab with the ID
  // tabId (see 'claude:rollback' in ClaudeInput.main.ts), from claude's checkpoint, and
  // resolves with whether it did: the files go back as they were, when the confirmation said
  // they would. When it couldn't, the confirmation says why.
  async carryOut(tabId: number, { messageId, sessionId, cwd }: RollbackCheckpoint) {
    if (!this.asked) return false;
    const restoreFiles = Boolean(this.asked.preview?.files?.length);
    this.setAsked({ ...this.asked, busy: true, error: undefined });
    const request = { tabId, messageId, sessionId: sessionId ?? null, cwd: cwd ?? null, restoreFiles };
    const { error } = await BridgeRequest.result(() => window.claude.rollback(request));
    if (error) this.setAsked((now) => now && { ...now, busy: false, error });
    return !error;
  }

  // Closes, once the rollback is done.
  finish() {
    this.setAsked(undefined);
  }
}
