// A piece of the line that the search shows of what it found.
export interface ExcerptPart {
  text: string;
  // Whether it's a word that someone typed, or one that has it in it, such as Docker for dock.
  isMatch: boolean;
}
