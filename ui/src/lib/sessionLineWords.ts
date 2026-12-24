// How the app says that a session waits its turn to run (see SessionLine): where it is in
// its project's line, and how many sessions the project runs at the same time.
export class SessionLineWords {
  // The endings of 1st, 2nd, 3rd and 4th, by the names Intl gives them.
  private static readonly ORDINALS = new Intl.PluralRules('en', { type: 'ordinal' });
  private static readonly ENDINGS: Partial<Record<Intl.LDMLPluralRule, string>> = { one: 'st', two: 'nd', few: 'rd' };

  // A session's place in line (place, 1 for the next to go): "Next in line", then "2nd in
  // line".
  static place(place: number) {
    if (place === 1) return 'Next in line';
    return `${place}${SessionLineWords.ENDINGS[SessionLineWords.ORDINALS.select(place)] ?? 'th'} in line`;
  }

  // As many sessions as a limit lets run (limit): "1 concurrent session", or "3 concurrent
  // sessions".
  static sessions(limit: number) {
    return `${limit} concurrent ${limit === 1 ? 'session' : 'sessions'}`;
  }
}
