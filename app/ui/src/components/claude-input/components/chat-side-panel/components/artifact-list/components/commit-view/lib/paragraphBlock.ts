import { BodyBlock } from './bodyBlock.ts';
import { ListBlock } from './listBlock.ts';

// A paragraph in a commit's body, its lines joined into one text.
export class ParagraphBlock extends BodyBlock {
  text: string;

  constructor(text: string) {
    super();
    this.text = text;
  }

  // The paragraph that line starts.
  static startingWith(line: string) {
    return new ParagraphBlock(line.trim());
  }

  // Any line but one that starts a list.
  takes(line: string) {
    return !ListBlock.startsItem(line);
  }

  add(line: string) {
    this.text += ` ${line.trim()}`;
  }
}
