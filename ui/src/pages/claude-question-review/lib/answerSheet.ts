import { useRef, useSyncExternalStore } from 'react';
import type { AskedQuestion } from './interfaces/AskedQuestion';
import { OptionLabel } from './optionLabel';

// Where a demo's answers have got to, each list by the question's place: the labels
// picked for each (picks), whether Other is picked for each (otherPicked) and what's
// typed there (otherText); the question a demo that asks one at a time shows (shown); and
// how the questions ended, if they have: your answers sent to Claude, a message of your
// own sent in their place (wrote, with what you wrote, written), or skipped.
type SheetState = {
  picks: string[][];
  otherPicked: boolean[];
  otherText: string[];
  shown: number;
  ended: 'sent' | 'wrote' | 'skipped' | null;
  written: string;
};

// The answers you give to Claude's questions (questions) in a demo, as you give them,
// made once for each demo by useAnswerSheet, which draws the demo again each time they
// change. It picks options as AskUserQuestion takes them, one for a question, or any
// number where multiSelect is set, keeps what you type as Other, says which questions
// have an answer, and says each answer in words, as Claude would get it.
export class AnswerSheet {
  // The choice every question ends with, for an answer of your own.
  static readonly OTHER = 'Other';

  readonly questions: AskedQuestion[];
  private now: SheetState;
  private readonly listeners = new Set<() => void>();

  constructor(questions: AskedQuestion[]) {
    this.questions = questions;
    this.now = AnswerSheet.blank(questions);
  }

  // The sheet of the demo that calls it, made once for it, which draws the demo again
  // each time the answers change.
  static useAnswerSheet(questions: AskedQuestion[]) {
    const made = useRef<AnswerSheet | null>(null);
    made.current ??= new AnswerSheet(questions);
    const sheet = made.current;
    useSyncExternalStore(sheet.subscribe, sheet.state);
    return sheet;
  }

  // Where the answers are, which changes only when they do.
  readonly state = () => this.now;

  // Whether the option labelled label is picked for the question numbered question.
  isPicked(question: number, label: string) {
    return this.now.picks[question]?.includes(label) ?? false;
  }

  // Picks the option labelled label for the question numbered question: in place of
  // what was picked, Other too, or, where you may pick more than one, beside it, where
  // picking it again unpicks it.
  pick(question: number, label: string) {
    const picked = this.now.picks[question] ?? [];
    if (!this.isMultiSelect(question)) {
      this.change({
        picks: AnswerSheet.replaced(this.now.picks, question, [label]),
        otherPicked: AnswerSheet.replaced(this.now.otherPicked, question, false),
      });
      return;
    }
    const next = picked.includes(label) ? picked.filter((each) => each !== label) : [...picked, label];
    this.change({ picks: AnswerSheet.replaced(this.now.picks, question, next) });
  }

  // Whether Other is picked for the question numbered question.
  isOtherPicked(question: number) {
    return this.now.otherPicked[question] ?? false;
  }

  // Picks Other for the question numbered question, in place of what was picked, or,
  // where you may pick more than one, beside it, where picking it again unpicks it.
  pickOther(question: number) {
    if (!this.isMultiSelect(question)) {
      this.change({
        picks: AnswerSheet.replaced(this.now.picks, question, []),
        otherPicked: AnswerSheet.replaced(this.now.otherPicked, question, true),
      });
      return;
    }
    this.change({ otherPicked: AnswerSheet.replaced(this.now.otherPicked, question, !this.isOtherPicked(question)) });
  }

  // What's typed as Other for the question numbered question.
  otherText(question: number) {
    return this.now.otherText[question] ?? '';
  }

  // Keeps text as what's typed as Other for the question numbered question.
  writeOther(question: number, text: string) {
    this.change({ otherText: AnswerSheet.replaced(this.now.otherText, question, text) });
  }

  // Answers the question numbered question with text, typed in the chat's text box, as
  // Other: in place of what was picked, or, where you may pick more than one, beside it.
  answerInOwnWords(question: number, text: string) {
    this.change({
      picks: this.isMultiSelect(question) ? this.now.picks : AnswerSheet.replaced(this.now.picks, question, []),
      otherPicked: AnswerSheet.replaced(this.now.otherPicked, question, true),
      otherText: AnswerSheet.replaced(this.now.otherText, question, text),
    });
  }

  // Whether the question numbered question has an answer: an option picked, or Other
  // with something typed.
  isAnswered(question: number) {
    const picked = this.now.picks[question] ?? [];
    return picked.length > 0 || (this.isOtherPicked(question) && this.otherText(question).trim() !== '');
  }

  // Whether every question has an answer.
  allAnswered() {
    return this.questions.every((_question, index) => this.isAnswered(index));
  }

  // The answer to the question numbered question in words, as Claude would get it: the
  // options picked and what's typed as Other, one after another.
  answerOf(question: number) {
    return this.partsOf(question).join(', ');
  }

  // The answer to the question numbered question as you'd read it back: as Claude gets
  // it, but with the option it recommends named without its "(Recommended)".
  answerShownOf(question: number) {
    return this.partsOf(question).map(OptionLabel.nameOf).join(', ');
  }

  // The question shown, for a demo that asks one at a time, by its place.
  shown() {
    return this.now.shown;
  }

  // Shows the question numbered question.
  show(question: number) {
    this.change({ shown: question });
  }

  // Whether the question shown is the last.
  showsLast() {
    return this.now.shown === this.questions.length - 1;
  }

  // Goes on from the question shown, once it has an answer: to the next, or, from the
  // last, sends the answers to Claude.
  goOn() {
    if (!this.isAnswered(this.now.shown)) return;
    if (this.showsLast()) this.send();
    else this.change({ shown: this.now.shown + 1 });
  }

  // How the questions ended, if they have (see SheetState).
  ended() {
    return this.now.ended;
  }

  // What you wrote in place of answering, once you have.
  written() {
    return this.now.written;
  }

  // Sends your answers to Claude.
  send() {
    this.change({ ended: 'sent' });
  }

  // Sends text, typed in the chat's text box, to Claude in place of your answers.
  sendInstead(text: string) {
    this.change({ ended: 'wrote', written: text });
  }

  // Skips the questions, which stops Claude, as denying what it asks does.
  skip() {
    this.change({ ended: 'skipped' });
  }

  // Puts the sheet back as it began, with nothing answered.
  startOver() {
    this.now = AnswerSheet.blank(this.questions);
    this.notifyListeners();
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private isMultiSelect(question: number) {
    return this.questions[question]?.multiSelect ?? false;
  }

  // The answer to the question numbered question: the labels of the options picked, then
  // what's typed as Other, when it's picked.
  private partsOf(question: number) {
    const parts = [...(this.now.picks[question] ?? [])];
    const typed = this.otherText(question).trim();
    if (this.isOtherPicked(question) && typed !== '') parts.push(typed);
    return parts;
  }

  private change(part: Partial<SheetState>) {
    this.now = { ...this.now, ...part };
    this.notifyListeners();
  }

  private notifyListeners() {
    for (const listener of this.listeners) listener();
  }

  // A sheet with nothing answered for questions, showing the first.
  private static blank(questions: AskedQuestion[]): SheetState {
    return {
      picks: questions.map(() => []),
      otherPicked: questions.map(() => false),
      otherText: questions.map(() => ''),
      shown: 0,
      ended: null,
      written: '',
    };
  }

  // list with the item at index replaced by item.
  private static replaced<T>(list: T[], index: number, item: T) {
    return list.map((each, at) => (at === index ? item : each));
  }
}
