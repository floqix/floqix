// What the demos say of a project's limit on how many of its sessions run at once, a
// number, or null for no limit.
export class SessionLimit {
  // What you can pick: no limit, or from 1 to 10 sessions.
  static readonly CHOICES: (number | null)[] = [null, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  // The endings of 1st, 2nd, 3rd and 4th, by the names Intl gives them.
  private static readonly ORDINALS = new Intl.PluralRules('en', { type: 'ordinal' });
  private static readonly ENDINGS: Partial<Record<Intl.LDMLPluralRule, string>> = { one: 'st', two: 'nd', few: 'rd', other: 'th' };

  // A choice as it's listed: "Unlimited" or "2".
  static label(limit: number | null) {
    return limit === null ? 'Unlimited' : String(limit);
  }

  // A limit in a sentence: "2 sessions at once", or "1 session at a time".
  static inWords(limit: number) {
    return limit === 1 ? '1 session at a time' : `${limit} sessions at once`;
  }

  // Where a session is in the line of those waiting their turn, counting from 1: "Next in
  // line", then "2nd in line".
  static placeInWords(place: number) {
    return place === 1 ? 'Next in line' : `${place}${SessionLimit.ENDINGS[SessionLimit.ORDINALS.select(place)]} in line`;
  }
}
