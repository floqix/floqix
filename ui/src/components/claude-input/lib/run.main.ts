// Runs in the main process (see the top of main.ts): a claude run that a chat asked for,
// or that claude started by itself (see TabClaude in tabClaude.main.ts), kept until the
// page has saved all its answers, and the runs kept so (the static members).
//
// A run is kept here as well as told to the page, so that a chat that starts over while
// it works, as when the page reloads or a change to the chat's code is hot-loaded under
// npm run dev, takes it up where it is (see tellAll, and 'claude:follow' in
// ClaudeInput.main.ts), and no answer is lost on the way. So a chat going away doesn't
// stop its run: only its tab being deleted does.
import type { WebContents } from 'electron';
import type { Answer, AnswerContent, Chat, PermissionDecision, PermissionRequest, RunEvent, Step } from '../../../lib/bridge.ts';
import { Bridge } from '../../../lib/bridge.main.ts';
import type { MessageContent } from '../attachments.main.ts';

// What works on a run now (see Run.handOver), by what it does as you steer a message into
// it (steer), stop what it's answering (interrupt), or answer what Claude waits on you to
// allow or deny (answerPermission, which says whether it could). Each is there only while
// it can be done.
type RunHandlers = {
  steer?: (id: string, content: MessageContent) => void;
  interrupt?: () => void;
  answerPermission?: (requestId: string, decision: PermissionDecision) => boolean;
};

export class Run {
  // The runs kept, by the ID the page gave each as it asked, or the app gave a turn claude
  // started by itself.
  private static readonly kept = new Map<string, Run>();

  readonly id: string;
  // The number of the tab whose chat it's for.
  readonly tabId: number;
  // When claude started on what it's answering now, and what it has done on that so far
  // (see claudeSteps.main.ts).
  private turnStartedAt = Date.now();
  private steps: Step[] = [];
  // What it waits on you to allow or deny, the oldest first (see claudePermissions.main.ts).
  private permissions: PermissionRequest[] = [];
  // What it has answered that the tab's conversation hasn't been saved with yet (see
  // forgetSaved), and how many answers it has given in all.
  private answers: Answer[] = [];
  private delivered = 0;
  // Whether it's done, and whether you've stopped what it's answering now, whose answer
  // hasn't come yet (see stop).
  private finished = false;
  private stopAsked = false;
  // What works on it now (see handOver).
  private handlers: RunHandlers = {};

  private constructor(id: string, tabId: number) {
    this.id = id;
    this.tabId = tabId;
  }

  // A run with the ID id, before claude has started on it, for the chat of the tab
  // numbered tabId, kept from now on.
  static start(id: string, tabId: number) {
    const run = new Run(id, tabId);
    Run.kept.set(id, run);
    return run;
  }

  // The run with the ID id, while it's kept.
  static of(id: string) {
    return Run.kept.get(id);
  }

  // The runs of the tab numbered tabId, the oldest first.
  static ofTab(tabId: number) {
    return [...Run.kept.values()].filter((run) => run.tabId === tabId);
  }

  // Whether a run of the tab numbered tabId is still working.
  static working(tabId: number) {
    return Run.ofTab(tabId).some((run) => !run.finished);
  }

  // The numbers of the tabs with a run kept: one still working, or one whose last answer
  // hasn't been saved with the tab's conversation yet.
  static tabs() {
    return [...new Set([...Run.kept.values()].map((run) => run.tabId))];
  }

  // An answer is the page's for good once its tab's conversation (chat, of the tab
  // numbered tabId) is saved with it, under its ID: its run forgets it then, and the
  // answers before it, which the page had first, including any it left out of the
  // conversation. A finished run is forgotten once its last answer is saved.
  static forgetSaved(tabId: number, chat: Chat | undefined) {
    const saved = new Set((chat?.messages ?? []).map((message) => message?.answerId).filter(Boolean));
    for (const run of Run.ofTab(tabId)) {
      const last = run.answers.findLastIndex((answer) => saved.has(answer.id));
      if (last >= 0) run.answers.splice(0, last + 1);
      if (run.finished && run.answers.length === 0) Run.kept.delete(run.id);
    }
  }

  // Forgets the runs of the tab numbered tabId, as when it's deleted or rolled back.
  static forgetTab(tabId: number) {
    for (const run of Run.ofTab(tabId)) Run.kept.delete(run.id);
  }

  // Tells the page (page) something about the runs of the tab numbered tabId, as a
  // 'claude:run-event' (see RunEvent in src/lib/bridge.ts). Everything about runs goes the
  // one way, so the page has it in the order it happened.
  static tell(page: WebContents, tabId: number, event: RunEvent) {
    Bridge.send(page, 'claude:run-event', tabId, event);
  }

  // Whether you've stopped what it's answering now, whose answer hasn't come yet (see
  // stop).
  get stopping() {
    return this.stopAsked;
  }

  // Whether it's no longer kept, as when its tab has been deleted.
  forgotten() {
    return Run.kept.get(this.id) !== this;
  }

  // Hands the run to what works on it now (handlers; see RunHandlers): the queue it waits
  // in, the claude starting on it, or the claude working on it.
  handOver(handlers: RunHandlers) {
    this.handlers = handlers;
  }

  // Stops what it's answering, as you asked, through what works on it (see handOver), and
  // says whether it could, as it can't once it has finished.
  stop() {
    if (this.finished) return false;
    this.stopAsked = true;
    this.handlers.interrupt?.();
    return true;
  }

  // Marks what it's answering as stopping, as when you deny what Claude asks for, which
  // stops claude by itself, so what works on the run isn't asked to stop it too.
  markStopping() {
    this.stopAsked = true;
  }

  // Whether a message can be steered into it now: while claude works on it.
  canSteer() {
    return this.handlers.steer !== undefined;
  }

  // Steers a message (content) into it, with the page's ID for the message (id), while
  // claude works on it, and says whether it could.
  steer(id: string, content: MessageContent) {
    if (!this.handlers.steer) return false;
    this.handlers.steer(id, content);
    return true;
  }

  // Gives claude your answer (decision) to what Claude waits on you for with the ID
  // requestId, and says whether it did: only while claude works on the run and still
  // waits on it.
  answerPermission(requestId: string, decision: PermissionDecision) {
    return this.handlers.answerPermission?.(requestId, decision) ?? false;
  }

  // Keeps a step Claude took, or that changed (step), and tells the page (page) of it.
  showStep(page: WebContents, step: Step) {
    this.steps = Run.withStep(this.steps, step);
    Run.tell(page, this.tabId, { type: 'step', runId: this.id, step });
  }

  // Keeps what Claude waits on you to allow or deny now (permissions), and tells the page
  // (page) of it.
  showPermissions(page: WebContents, permissions: PermissionRequest[]) {
    this.permissions = permissions;
    Run.tell(page, this.tabId, { type: 'permissions', runId: this.id, permissions });
  }

  // An answer (content) it goes on after, told to the page (page), which came now, or at
  // the time at. It's the answer to what you stopped, if you did.
  answer(page: WebContents, content: AnswerContent, at = Date.now()) {
    this.deliver(page, content, false, at);
  }

  // The answer to claude's last turn (content, which came at the time at), held back until
  // claude went straight on to another (see TabClaude), as one it goes on after: a stop
  // you asked for meanwhile is for the turn claude went on to, and still holds.
  answerHeld(page: WebContents, content: AnswerContent, at: number) {
    const stopping = this.stopAsked;
    this.deliver(page, content, false, at);
    this.stopAsked = stopping;
  }

  // Its last answer (content), told to the page (page), which came now, or at the time at
  // when it was held back. It's the answer to what you stopped, if you did, and the run is
  // done.
  finish(page: WebContents, content: AnswerContent, at = Date.now()) {
    this.deliver(page, content, true, at);
  }

  // Tells the page (page) all it may not have of the run, for it to take up as it is (see
  // 'run' in RunEvent): whether it has finished, whether you've stopped what it's
  // answering, when claude started on that, its steps on it so far, what it waits on you
  // to allow or deny, and its answers that the tab's conversation hasn't been saved with.
  tellAll(page: WebContents) {
    const { id: runId, finished, stopAsked: stopping, turnStartedAt, steps, permissions, answers } = this;
    Run.tell(page, this.tabId, { type: 'run', runId, finished, stopping, turnStartedAt, steps, permissions, answers });
  }

  // An answer (fields), kept until the page has saved it, and told to the page (page),
  // which came at the time at. The steps so far go with it. Whatever it is, it's the
  // answer to what you stopped, if you did. A final one ends the run.
  private deliver(page: WebContents, fields: AnswerContent, final: boolean, at: number) {
    const answer: Answer = { ...fields, id: `${this.id}:${this.delivered++}`, startedAt: this.turnStartedAt, at, final };
    this.answers.push(answer);
    this.steps = [];
    this.stopAsked = false;
    if (final) {
      this.finished = true;
      this.permissions = [];
      this.handlers = {};
    } else {
      this.turnStartedAt = answer.at;
    }
    Run.tell(page, this.tabId, { type: 'answer', runId: this.id, answer });
  }

  // The steps so far with step, which claude sent as it took it or as it changed, in the
  // place of the one with its ID, or added at the end.
  private static withStep(steps: Step[], step: Step) {
    const index = steps.findIndex((each) => each.id === step.id);
    return index < 0 ? [...steps, step] : steps.with(index, step);
  }
}
