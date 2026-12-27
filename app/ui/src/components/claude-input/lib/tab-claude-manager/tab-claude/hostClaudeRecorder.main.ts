// Runs in the main process (see the top of main.ts): keeps the record of the claude a tab's
// chat works with (see TabClaude in tabClaude.main.ts) up to date while it's at work on a
// host, for the app to take it up when it opens again (see HostClaudeRecord), and has
// claude outlive the app for as long as there's one. A claude that can't outlive the app,
// as one on the local machine can't, gets no record.
import type { ClaudeCli } from '../../../../../lib/claude-cli/claudeCli.main.ts';
import type { HostClaudeRecord } from '../../interfaces/HostClaudeRecord.main.ts';
import type { HostClaudeRecords } from '../hostClaudeRecords.main.ts';

export class HostClaudeRecorder {
  // How long changes to claude may wait before its record is written, as claude can print
  // many messages a second.
  private static readonly WAIT_MS = 1000;

  private readonly tabId: number;
  private readonly cli: ClaudeCli;
  private readonly records: () => HostClaudeRecords;
  private readonly currentRecord: () => HostClaudeRecord | undefined;
  // Writes the record once WAIT_MS has passed since claude changed.
  private timer: NodeJS.Timeout | undefined;
  private ended = false;

  // For the claude cli of the tab with the ID tabId. records gives the records the app
  // keeps, and currentRecord what it keeps of claude as it is now, or undefined while claude
  // has nothing to do.
  constructor(tabId: number, cli: ClaudeCli, records: () => HostClaudeRecords, currentRecord: () => HostClaudeRecord | undefined) {
    this.tabId = tabId;
    this.cli = cli;
    this.records = records;
    this.currentRecord = currentRecord;
  }

  // Has the record written soon, as something of claude has changed.
  recordSoon() {
    if (this.ended || !this.cli.canOutliveApp()) return;
    this.timer ??= setTimeout(() => this.recordNow(), HostClaudeRecorder.WAIT_MS);
  }

  // Writes the record while claude is at work, and has claude outlive the app, or forgets
  // the record once claude has nothing to do.
  recordNow() {
    this.cancelTimer();
    if (this.ended || !this.cli.canOutliveApp()) return;
    const record = this.currentRecord();
    this.cli.setOutlivesApp(record !== undefined);
    if (record) this.records().keep(record);
    else this.records().forget(this.tabId);
  }

  // Forgets the record for good, as claude ends. Once is enough: a record the tab has after
  // that is of the claude that works for it next.
  end() {
    if (this.ended) return;
    this.ended = true;
    this.cancelTimer();
    if (this.cli.canOutliveApp()) this.records().forget(this.tabId);
  }

  private cancelTimer() {
    clearTimeout(this.timer);
    this.timer = undefined;
  }
}
