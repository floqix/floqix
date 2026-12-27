// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a program kept running that answers each line written to it with a line of
// JSON (see JsonLines), such as PowerShell reading its input in a loop, so that each
// question costs only its answer, not the program's start. It's asked one question at a
// time, each after the one before has its answer. Answer is what each answer holds, as
// the program says.
import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import { JsonLines } from '../../../jsonLines.main.ts';

export class AnsweringProcess<Answer> {
  // How long the program may take to answer before it's taken to have hung, in ms: longer
  // for its first answer, which it has to start for, as on a busy system that alone can take
  // over ten seconds.
  private static readonly FIRST_TIMEOUT_MS = 30_000;
  private static readonly TIMEOUT_MS = 10_000;

  private readonly child: ChildProcessWithoutNullStreams;
  private readonly lines = new JsonLines<Answer>();
  // The answer to the question the program is answering now, while there is one, which
  // fails if the program ends before it answers.
  private answer?: PromiseWithResolvers<Answer>;
  // The last question asked, which the next one waits for.
  private last: Promise<unknown> = Promise.resolve();
  // How long the program may take over the next question, in ms.
  private timeoutMs = AnsweringProcess.FIRST_TIMEOUT_MS;
  private ended = false;

  // Starts the program, command, with args, without a window on Windows.
  constructor(command: string, args: string[]) {
    this.child = spawn(command, args, { windowsHide: true });
    this.child.stdout.setEncoding('utf8');
    this.child.stdout.on('data', (text: string) => this.lines.read(text).forEach((line) => this.answerWith(line)));
    this.child.stderr.resume();
    this.child.stdin.on('error', () => {});
    this.child.on('error', () => this.end());
    this.child.on('close', () => this.end());
  }

  // Whether the program has ended, so it answers nothing more.
  hasEnded() {
    return this.ended;
  }

  // Asks the program question, a line, once the questions before it have their answers,
  // and resolves with its answer, or with nothing once it has ended, or when it takes too
  // long (see TIMEOUT_MS), which ends it.
  ask(question: string) {
    const answered = this.last.then(() => this.askNow(question));
    this.last = answered;
    return answered;
  }

  // Ends the program.
  stop() {
    this.child.kill();
    this.end();
  }

  private askNow(question: string) {
    if (this.ended) return Promise.resolve(undefined);
    const answer = Promise.withResolvers<Answer>();
    this.answer = answer;
    const timeout = setTimeout(() => this.stop(), this.timeoutMs);
    this.timeoutMs = AnsweringProcess.TIMEOUT_MS;
    this.child.stdin.write(`${question}\n`);
    return answer.promise.catch(() => undefined).finally(() => clearTimeout(timeout));
  }

  private answerWith(line: Answer) {
    const answer = this.answer;
    this.answer = undefined;
    answer?.resolve(line);
  }

  private end() {
    this.ended = true;
    const answer = this.answer;
    this.answer = undefined;
    answer?.reject(new Error('The program ended before it answered.'));
  }
}
