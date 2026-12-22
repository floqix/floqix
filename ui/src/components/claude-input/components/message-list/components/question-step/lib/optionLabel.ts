// An option's label as Claude writes it, where an option it recommends ends in
// "(Recommended)", as AskUserQuestion tells Claude to write one, which the question card
// shows as a tag of its own after the label, and the answers without it.
export class OptionLabel {
  private static readonly RECOMMENDED = /\s*\(Recommended\)$/;

  // The label without its "(Recommended)".
  static nameOf(label: string) {
    return label.replace(OptionLabel.RECOMMENDED, '');
  }

  // Whether Claude recommends the option labelled label.
  static isRecommended(label: string) {
    return OptionLabel.RECOMMENDED.test(label);
  }

  // An answer as you'd read it back (answer, as claude takes it: labels and what you typed,
  // joined with ", "), with each label Claude recommended named without its
  // "(Recommended)".
  static answerShown(answer: string) {
    return answer
      .split(', ')
      .map((part) => OptionLabel.nameOf(part))
      .join(', ');
  }
}
