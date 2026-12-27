// What holds back a skill a search found, as the Add skills dialog lists it (see
// FoundSkills): a copy of it is in the list already (InListHoldback), another skill there
// has its name (SameNameHoldback), or nothing does (NoHoldback). Each says what its row
// notes beside the skill (note, left out where it notes nothing), whether the skill starts
// checked, and whether Add leaves it out even when it's checked.
export abstract class Holdback {
  readonly note?: string;

  // Whether the skill starts checked, before you've changed any.
  startsChecked() {
    return false;
  }

  // Whether Add leaves the skill out, checked or not, and its row is dimmed.
  keepsOut() {
    return false;
  }
}
