// A Target as the page reads it (see PageElements), which takes no RegExp: text, the whole
// of a name, or the source and flags of a pattern one has in it.
export interface PageQuery {
  text?: string;
  source?: string;
  flags?: string;
  selector?: string;
  within?: PageQuery;
  nth?: number;
}
