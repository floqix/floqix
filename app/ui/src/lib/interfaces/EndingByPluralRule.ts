// The ending of an ordinal number, such as the "nd" of 2nd, for each kind of number that
// Intl's ordinal rules tell apart (Intl.LDMLPluralRule), where English has one of its own:
// one, two and few. The rest end in "th" (see ConcurrencyLimitWords).
export interface EndingByPluralRule {
  zero?: string;
  one?: string;
  two?: string;
  few?: string;
  many?: string;
  other?: string;
}
