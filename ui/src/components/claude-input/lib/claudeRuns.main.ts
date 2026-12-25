// Runs in the main process (see the top of main.ts): how a run of a chat's claude (see
// Run) is made, answered and told to the page, for the chat (ClaudeInput.main.ts, beside
// lib/), which keeps its runs, and for the claude that answers them (TabClaude, in
// tabClaude.main.ts). It keeps nothing itself.
import type { WebContents } from 'electron';
import type { Answer, AnswerContent, RunEvent } from '../../../lib/bridge.ts';
import { Bridge } from '../../../lib/bridge/bridge.main.ts';
import { AnswerNumbering } from './answerNumbering.main.ts';
import type { HostClaudeRecord } from './interfaces/HostClaudeRecord.main.ts';
import type { Run } from './interfaces/Run.main.ts';

export class ClaudeRuns {
  // A run with the ID runId before claude has started on it (see Run), for the chat of the
  // tab with the ID tabId.
  static newRun(runId: string, tabId: number): Run {
    return {
      tabId,
      turnStartedAt: Date.now(),
      steps: [],
      permissions: [],
      answers: [],
      answerNumbering: new AnswerNumbering(runId),
      finished: false,
      stopping: false,
      steer: null,
      interrupt: null,
      answerPermission: null,
      answerQuestions: null,
    };
  }

  // The run that claude worked on for the tab with the ID tabId when the app last quit, as
  // it was kept (kept).
  static keptRun(tabId: number, { id, turnStartedAt, stopping, answers, numbered }: NonNullable<HostClaudeRecord['run']>): Run {
    return { ...ClaudeRuns.newRun(id, tabId), turnStartedAt, stopping, answers, answerNumbering: new AnswerNumbering(id, numbered) };
  }

  // An answer to the run with the ID runId (run), kept until the page has saved it, and
  // told to the page (sender), which came now, or at the time at when it was held back.
  // The steps so far go with it. Whatever it is, it's the answer to what you stopped, if
  // you did. A final one ends the run.
  static deliver(sender: WebContents, runId: string, run: Run, fields: AnswerContent, final: boolean, at = Date.now()) {
    const answer: Answer = { ...fields, id: run.answerNumbering.newId(), startedAt: run.turnStartedAt, at, final };
    run.answers.push(answer);
    run.steps = [];
    run.stopping = false;
    if (final) {
      run.finished = true;
      run.permissions = [];
      run.steer = null;
      run.interrupt = null;
      run.answerPermission = null;
      run.answerQuestions = null;
    } else {
      run.turnStartedAt = answer.at;
    }
    ClaudeRuns.tell(sender, run.tabId, { type: 'answer', runId, answer });
  }

  // Tells the page (sender) something about the runs of the tab with the ID tabId, as a
  // 'claude:run-event' (see RunEvent in src/lib/bridge.ts). Everything about runs goes the
  // one way, so the page has it in the order it happened.
  static tell(sender: WebContents, tabId: number, event: RunEvent) {
    Bridge.send(sender, 'claude:run-event', tabId, event);
  }
}
