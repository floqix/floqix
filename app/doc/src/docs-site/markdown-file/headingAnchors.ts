// The anchors of a file's headings, in order, as GitHub makes them: the heading in lower case,
// without punctuation and with hyphens for spaces, and a number after one that's there already.
export class HeadingAnchors {
  private readonly timesUsed = new Map<string, number>();

  // The anchor of the file's next heading.
  next(heading: string) {
    const anchor = heading.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '').replaceAll(' ', '-');
    const times = this.timesUsed.get(anchor) ?? 0;
    this.timesUsed.set(anchor, times + 1);
    return times === 0 ? anchor : `${anchor}-${times}`;
  }
}
