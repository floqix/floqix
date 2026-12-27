// A part of a commit's body, as CommitMessage.blocks reads it: a paragraph (ParagraphBlock),
// a list (ListBlock), or the trailers git keeps at its end (TrailersBlock). Reading the
// body line by line, each says whether the next line goes on with it (takes), and takes it
// in (add); otherwise the line starts a block of its own.
export abstract class BodyBlock {
  // Whether line, the next of the body, goes on with this block.
  abstract takes(line: string): boolean;

  // Takes line in, which takes said goes on with this block.
  abstract add(line: string): void;
}
