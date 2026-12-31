// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a run of a chat's claude: what Claude does on a message you sent, with those you
// steer into it, or on a turn claude starts by itself, until its last answer. What comes of it
// is told to the chat as it comes, and kept here until the chat's conversation has been saved
// with it, for a chat that starts over to take up (see ChatRuns).
//
// What you do with a run goes to the claude that works on it, once claude has its message (see
// workedOnBy). A stop before that holds: the message then never goes to claude (see isStopping).
import type { Answer, AnswerContent, AnswerRunEvent, PermissionRequest, PermissionsRunEvent, QuestionsReply, RunRunEvent, Step, StepRunEvent } from '../../../../lib/bridge.ts';
import type { MessageContent } from '../../../../lib/claude-client/claudeClient.main.ts';
import type { ChatPage } from '../chat-page/chatPage.main.ts';
import type { KeptRun } from '../interfaces/KeptRun.main.ts';
import type { RunningClaude } from '../interfaces/RunningClaude.main.ts';
import { StepList } from '../stepList.ts';
import { AnswerNumbering } from './answerNumbering.main.ts';

export class ClaudeRun {
  // The page its chat is in, and its ID.
  readonly page: ChatPage;
  readonly id: string;
  private readonly numbering: AnswerNumbering;
  // When claude started on what it's answering now, and what it has done on that so far (see
  // ClaudeSteps).
  private turnStartedAt: number;
  private stepsSoFar: Step[] = [];
  // What claude waits on you to allow or deny, the oldest first (see SessionPermissions), and the
  // IDs of what it had your answer to.
  private permissions: PermissionRequest[] = [];
  private readonly answered = new Set<string>();
  // Its answers that the chat's conversation hasn't been saved with yet, the first first.
  private readonly answers: Answer[];
  // Whether you've stopped what it's answering now, whose answer hasn't come yet, and whether
  // it has had its last answer.
  private stopping: boolean;
  private finished = false;
  // The claude that works on it, while one does, and while it waits its turn, what takes it out
  // of the line.
  private claude?: RunningClaude;
  private drop?: () => void;
  // What to call once it's no longer at work, or waits on you, or no longer does (see onChange).
  private changed = () => {};

  // A run with the ID id, for the chat in page: one that claude hasn't started on yet, or the
  // one it worked on when the app last quit, as it was kept (kept).
  constructor(page: ChatPage, id: string, kept?: KeptRun) {
    this.page = page;
    this.id = id;
    this.numbering = new AnswerNumbering(id, kept?.numbered);
    this.turnStartedAt = kept?.turnStartedAt ?? Date.now();
    this.answers = kept?.answers ?? [];
    this.stopping = kept?.stopping ?? false;
  }

  // Calls listener each time what claude waits on you for in it changes, and once it has had its
  // last answer (see asks and atWork).
  onChange(listener: () => void) {
    this.changed = listener;
  }

  // Whether its last answer is still to come.
  atWork() {
    return !this.finished;
  }

  // Whether claude waits on you in it, to allow or deny something, or to answer its questions.
  asks() {
    return !this.finished && this.permissions.length > 0;
  }

  // The IDs of what claude waits on you for in it, the oldest first: none once you've stopped it,
  // as claude then drops what it asked.
  asked() {
    return this.asks() && !this.stopping ? this.permissions.map(({ id }) => id) : [];
  }

  // Whether claude has your answer to what it asked in it under the ID requestId.
  hasAnswerTo(requestId: string) {
    return this.answered.has(requestId);
  }

  // Whether you've stopped what it's answering now, whose answer hasn't come yet. One that
  // claude doesn't have yet, claude must never get.
  isStopping() {
    return this.stopping;
  }

  // What Claude has done so far on what it's answering now.
  steps() {
    return this.stepsSoFar;
  }

  // Its answers that the chat's conversation hasn't been saved with yet.
  unsavedAnswers() {
    return this.answers;
  }

  // What the app keeps of it while it's closed (see HostClaudeRecord).
  kept(): KeptRun {
    return { id: this.id, turnStartedAt: this.turnStartedAt, stopping: this.stopping, answers: this.answers, numbered: this.numbering.count() };
  }

  // Forgets the answers up to the last one that the chat's conversation has been saved with
  // (saved, the IDs of those it has), and says whether that leaves nothing to keep the run for:
  // its last answer has come, and it's saved.
  forgetSaved(saved: Set<string>) {
    const last = this.answers.findLastIndex((answer) => saved.has(answer.id));
    if (last >= 0) this.answers.splice(0, last + 1);
    return this.finished && this.answers.length === 0;
  }

  // Stops what claude is answering in it, and says whether there was anything to stop, as there
  // isn't once it has had its last answer. One that waits its turn ends there.
  stop() {
    if (this.finished) return false;
    this.stopping = true;
    if (this.claude) this.claude.interrupt();
    else this.drop?.();
    return true;
  }

  // Whether a message can be steered into it, as while claude works on it.
  canSteer() {
    return this.claude !== undefined;
  }

  // Steers a message into it (content), with the page's ID id, and says whether it joined the
  // run, which it can't once claude has finished.
  steer(id: string, content: MessageContent) {
    const { claude } = this;
    claude?.steer(id, content);
    return claude !== undefined;
  }

  // Gives claude your answer (decision) to its permission request with the ID requestId, and
  // says whether claude still waited on it.
  answerPermission(requestId: string, decision: string) {
    return this.took(requestId, this.claude?.answerPermission(requestId, decision));
  }

  // Gives claude your answer (reply) to the questions it asks in its request with the ID
  // requestId, and says whether claude still waited on it.
  answerQuestions(requestId: string, reply: QuestionsReply) {
    return this.took(requestId, this.claude?.answerQuestions(requestId, reply));
  }

  // It waits its turn, as claude works on another run: stopping it meanwhile drops it, which
  // drop does.
  waitsInLine(drop: () => void) {
    this.drop = drop;
  }

  // It waits its turn no more, as claude is about to start on it: a stop holds until claude has
  // its message.
  leavesLine() {
    this.drop = undefined;
  }

  // claude works on it now, and takes what you do with it.
  workedOnBy(claude: RunningClaude) {
    this.claude = claude;
  }

  // Denying what claude asked for stops what it's answering, as stop does, without having claude
  // interrupted.
  stoppedByDenial() {
    this.stopping = true;
  }

  // Keeps a step that Claude took on what it's answering, or one that has changed (step), and
  // tells the chat.
  showStep(step: Step) {
    this.stepsSoFar = StepList.withStep(this.stepsSoFar, step);
    const event: StepRunEvent = { type: 'step', runId: this.id, step };
    this.page.tell(event);
  }

  // Keeps what claude waits on you to allow or deny now (permissions), and tells the chat.
  showPermissions(permissions: PermissionRequest[]) {
    this.permissions = permissions;
    const event: PermissionsRunEvent = { type: 'permissions', runId: this.id, permissions };
    this.page.tell(event);
    this.changed();
  }

  // Tells the chat of the run as it is now, for the chat to take up as one of its own, such as
  // one for a turn that claude started by itself. steps is what Claude has done so far on what
  // it's answering, for a run that the app has taken up, which has read that again.
  show(steps = this.stepsSoFar) {
    this.stepsSoFar = steps;
    this.tellWhole(this.page, []);
  }

  // Tells page, whose chat has started over, all it may not have of the run, with the answers
  // that its conversation hasn't been saved with.
  replay(page: ChatPage) {
    this.tellWhole(page, this.answers);
  }

  // Gives the chat an answer that the run goes on after (answer), such as one that came before
  // the messages steered in as claude finished its turn.
  answer(answer: AnswerContent) {
    this.deliver(answer, false, Date.now());
  }

  // Gives the chat an answer that was held back (answer), which came at the time at, as claude
  // has started on the turn it goes straight on to (see hold in TabClaude). A stop you asked for
  // meanwhile is for that turn.
  answerHeldBack(answer: AnswerContent, at: number) {
    const { stopping } = this;
    this.deliver(answer, false, at);
    this.stopping = stopping;
  }

  // Ends the run with its last answer (answer), which came now, or at the time at when it was
  // held back.
  end(answer: AnswerContent, at = Date.now()) {
    this.finished = true;
    this.permissions = [];
    this.claude = undefined;
    this.drop = undefined;
    this.deliver(answer, true, at);
    this.changed();
  }

  // Whether claude took your answer to what it asked under the ID requestId (taken, left out when
  // no claude works on the run), which it keeps.
  private took(requestId: string, taken = false) {
    if (taken) this.answered.add(requestId);
    return taken;
  }

  // Keeps an answer until the chat's conversation has been saved with it, and tells the chat.
  // The steps so far go with it. Whatever it is, it's the answer to what you stopped, if you
  // did.
  private deliver(content: AnswerContent, final: boolean, at: number) {
    const answer: Answer = { ...content, id: this.numbering.newId(), startedAt: this.turnStartedAt, at, final };
    this.answers.push(answer);
    this.stepsSoFar = [];
    this.stopping = false;
    if (!final) this.turnStartedAt = at;
    const event: AnswerRunEvent = { type: 'answer', runId: this.id, answer };
    this.page.tell(event);
  }

  // Tells page of the whole run as it is now, with answers.
  private tellWhole(page: ChatPage, answers: Answer[]) {
    const { id: runId, finished, stopping, turnStartedAt, stepsSoFar: steps, permissions } = this;
    const event: RunRunEvent = { type: 'run', runId, finished, stopping, turnStartedAt, steps, permissions, answers };
    page.tell(event);
  }
}
