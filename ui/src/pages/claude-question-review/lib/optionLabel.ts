// An option's label as Claude writes it, where an option it recommends ends in
// "(Recommended)", as AskUserQuestion's instructions tell it to write one, which the
// demos show as a tag of its own after the label.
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
}
