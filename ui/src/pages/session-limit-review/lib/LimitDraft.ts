// What a project's settings dialog has for its limit on concurrent sessions before you save
// it: whether there is one (limited), and the digits in the number field (number), which
// stay as they were while there's none, so they're back if you want a limit after all.
export interface LimitDraft {
  limited: boolean;
  number: string;
}
