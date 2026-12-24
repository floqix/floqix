import type { SetupStepState } from '../../../lib/setupStepStyles.ts';
import { HostSetupSteps, type SetupChapterId } from './hostSetupSteps.ts';
import type { LinuxHost } from './interfaces/LinuxHost.ts';
import type { SetupChapter } from './interfaces/SetupChapter.ts';
import type { SetupStep } from './interfaces/SetupStep.ts';

// What a finished chapter achieved, in one line, and under it what it found already
// there rather than installed, or null.
type ChapterSummary = { line: string; alreadyThere: string | null };

// The three chapters a host's setup is told in, as the user picked in a design review:
// Connect, Install and Finish, each holding its steps (see HostSetupSteps), where each
// has got to, its heading, and once it's finished, a line that says what it achieved.
export class HostSetupChapters {
  // The chapters, in the order their steps run.
  static readonly ORDER: readonly SetupChapterId[] = ['connect', 'install', 'finish'];

  // The steps' chapters as they are now.
  static of(steps: readonly SetupStep[]): SetupChapter[] {
    return HostSetupChapters.ORDER.map((id) => {
      const mine = steps.filter((step) => HostSetupSteps.chapterOf(step.id) === id);
      return {
        id,
        state: HostSetupChapters.stateOf(mine),
        steps: mine,
        current: mine.find((step) => step.state === 'running' || step.state === 'needs' || step.state === 'failed') ?? null,
        elapsed: HostSetupChapters.elapsedOf(mine),
      };
    });
  }

  // A chapter's heading while it hasn't finished.
  static heading(id: SetupChapterId, host: LinuxHost) {
    if (id === 'connect') return `Connect to ${host.address}`;
    if (id === 'install') return 'Install what Claude needs';
    return 'Finish setting up';
  }

  // What a chapter holds, for one that hasn't started: its steps' names, such as
  // "Node.js · Host server · Claude Code".
  static contents(chapter: SetupChapter) {
    return chapter.steps.map((step) => HostSetupSteps.nameOf(step.id)).join(' · ');
  }

  // Where a chapter is, as "2 of 3", while one of its steps is under way.
  static position(chapter: SetupChapter) {
    if (!chapter.current) return null;
    return `${chapter.steps.indexOf(chapter.current) + 1} of ${chapter.steps.length}`;
  }

  // Whether a chapter has finished: each of its steps done, found or done with a warning.
  static isFinished(chapter: SetupChapter) {
    return chapter.state === 'done' || chapter.state === 'warning';
  }

  // What a finished chapter achieved, for the host it set up.
  static summary(chapter: SetupChapter, host: LinuxHost): ChapterSummary {
    const step = (id: string) => chapter.steps.find((s) => s.id === id);
    if (chapter.id === 'connect') {
      const system = step('system')?.found?.split(' · ').slice(0, 2).join(' · ');
      return { line: system ? `Connected to ${host.address} · ${system}` : `Connected to ${host.address}`, alreadyThere: null };
    }
    if (chapter.id === 'install') {
      const installed = HostSetupChapters.names(chapter.steps.filter((s) => s.state === 'done'));
      const found = HostSetupChapters.names(chapter.steps.filter((s) => s.state === 'found'));
      const there = found.length ? `${HostSetupChapters.capitalized(HostSetupChapters.listed(found))} ${found.length > 1 ? 'were' : 'was'} already there` : null;
      return installed.length ? { line: `Installed ${HostSetupChapters.listed(installed)}`, alreadyThere: there } : { line: there ?? '', alreadyThere: null };
    }
    const signedIn = step('signin')?.state === 'found' ? 'Claude was already signed in' : 'Claude is signed in';
    const line = step('service')?.state === 'warning' ? `${signedIn}, but the server runs until you log out` : `${signedIn}, and the server starts by itself`;
    return { line, alreadyThere: null };
  }

  // A chapter's state, from its steps'.
  private static stateOf(steps: SetupStep[]): SetupStepState {
    const states = steps.map((step) => step.state);
    if (states.includes('failed')) return 'failed';
    if (states.includes('needs')) return 'needs';
    if (states.every((state) => state === 'pending')) return 'pending';
    if (states.every((state) => state === 'done' || state === 'found' || state === 'warning')) return states.includes('warning') ? 'warning' : 'done';
    return 'running';
  }

  // How long a chapter's steps took, or have taken so far, from the first's start to the
  // latest's end, or null before any started.
  private static elapsedOf(steps: SetupStep[]) {
    const begun = steps.filter((step) => step.started !== null);
    if (!begun.length) return null;
    const start = Math.min(...begun.map((step) => step.started ?? 0));
    const end = Math.max(...begun.map((step) => (step.started ?? 0) + step.elapsed));
    return end - start;
  }

  // What steps installed or found, by the names a summary gives them.
  private static names(steps: SetupStep[]) {
    return steps.map(HostSetupSteps.summaryName).filter((name) => name !== null);
  }

  // Names as a sentence lists them: "a", "a and b", "a, b and c".
  private static listed(names: string[]) {
    return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
  }

  // text with its first letter in capitals, as at the start of a line.
  private static capitalized(text: string) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }
}
