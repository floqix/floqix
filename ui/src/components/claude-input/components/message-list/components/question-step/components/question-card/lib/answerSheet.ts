import { useRef, useSyncExternalStore } from 'react';
import type { AskedQuestion } from '../../../../../../../../../lib/bridge.ts';

// Where the answers have got to, each list by the question's index: the labels picked for
// each (picks), whether Other is picked for each (otherPicked) and what's typed there
// (otherText); and the question shown, by its index (shown).
type SheetState = {
  picks: string[][];
  otherPicked: boolean[];
  otherText: string[];
  shown: number;
};

// The answers you give to the questions Claude asks (questions) in a question card, as
// you give them, made once for each card by useAnswerSheet, which draws the card again
// each time they change. It picks options as AskUserQuestion takes them, one for a
// question, or any number where multiSelect is set, keeps what you type as Other, says
// which questions have an answer, and gives your answers as claude takes them (see
// answers). The card shows one question at a time, which the sheet keeps too.
export class AnswerSheet {
  // The choice every question ends with, for an answer of your own.
  static readonly OTHER = 'Other';

  readonly questions: AskedQuestion[];
  private now: SheetState;
  private readonly listeners = new Set<() => void>();

  constructor(questions: AskedQuestion[]) {
    this.questions = questions;
    this.now = {
      picks: questions.map(() => []),
      otherPicked: questions.map(() => false),
      otherText: questions.map(() => ''),
      shown: 0,
    };
  }

  // The sheet of the card that calls it, for the questions it asks, made once for it,
  // which draws the card again each time the answers change.
  static useAnswerSheet(questions: AskedQuestion[]) {
    const made = useRef<AnswerSheet | null>(null);
    made.current ??= new AnswerSheet(questions);
    const sheet = made.current;
    useSyncExternalStore(sheet.subscribe, sheet.state);
    return sheet;
  }

  // Where the answers are, which changes only when they do.
  private readonly state = () => this.now;

  // Whether the option labelled label is picked for the question at index question.
  isPicked(question: number, label: string) {
    return this.now.picks[question]?.includes(label) ?? false;
  }

  // Picks the option labelled label for the question at index question: in place of what
  // was picked, Other too, or, where you may pick more than one, beside it, where picking
  // it again deselects it.
  pick(question: number, label: string) {
    if (!this.isMultiSelect(question)) {
      this.change({
        picks: AnswerSheet.replaced(this.now.picks, question, [label]),
        otherPicked: AnswerSheet.replaced(this.now.otherPicked, question, false),
      });
      return;
    }
    const picked = this.now.picks[question] ?? [];
    const next = picked.includes(label) ? picked.filter((each) => each !== label) : [...picked, label];
    this.change({ picks: AnswerSheet.replaced(this.now.picks, question, next) });
  }

  // Whether Other is picked for the question at index question.
  isOtherPicked(question: number) {
    return this.now.otherPicked[question] ?? false;
  }

  // Picks Other for the question at index question, in place of what was picked, or,
  // where you may pick more than one, beside it, where picking it again deselects it.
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

  // What's typed as Other for the question at index question.
  otherText(question: number) {
    return this.now.otherText[question] ?? '';
  }

  // Keeps text as what's typed as Other for the question at index question.
  writeOther(question: number, text: string) {
    this.change({ otherText: AnswerSheet.replaced(this.now.otherText, question, text) });
  }

  // Whether the question at index question has an answer: an option picked, or Other
  // with something typed.
  isAnswered(question: number) {
    return this.partsOf(question).length > 0;
  }

  // The question shown, by its index.
  shown() {
    return this.now.shown;
  }

  // Shows the question at index question.
  show(question: number) {
    this.change({ shown: question });
  }

  // Whether the question shown is the last.
  showsLast() {
    return this.now.shown >= this.questions.length - 1;
  }

  // Shows the question after the one shown.
  showNext() {
    if (!this.showsLast()) this.change({ shown: this.now.shown + 1 });
  }

  // Your answers as claude takes them: by each question's text, the label of each option
  // picked, as Claude wrote it, and what's typed as Other, joined with ", ".
  answers(): Record<string, string> {
    return Object.fromEntries(this.questions.map((asked, index) => [asked.question, this.partsOf(index).join(', ')]));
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

  // The answer to the question at index question: the labels of the options picked, then
  // what's typed as Other, when it's picked and not blank.
  private partsOf(question: number) {
    const parts = [...(this.now.picks[question] ?? [])];
    const typed = this.otherText(question).trim();
    if (this.isOtherPicked(question) && typed !== '') parts.push(typed);
    return parts;
  }

  private change(part: Partial<SheetState>) {
    this.now = { ...this.now, ...part };
    for (const listener of this.listeners) listener();
  }

  // list with the item at index replaced by item.
  private static replaced<T>(list: T[], index: number, item: T) {
    return list.map((each, at) => (at === index ? item : each));
  }
}
