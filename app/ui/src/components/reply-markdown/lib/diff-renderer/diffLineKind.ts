// What one of a diff's lines is (see DiffRenderer.diffLineKinds): an added line
// (AddedDiffLine), a removed one (RemovedDiffLine), or any other (ContextDiffLine). Each
// carries its name, which its row is marked with for ReplyMarkdown.css, the indicator
// drawn in the column before its text, and the text drawn after it.
export abstract class DiffLineKind {
  abstract readonly name: string;
  abstract readonly indicator: string;

  // What's drawn of line after its indicator: the line without the + or - that starts it.
  text(line: string) {
    return line.slice(1);
  }
}
