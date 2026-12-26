// A skill to show in a task's description (name), asked for at a moment (at), so the same
// one can be asked for again, as clicking it in the list of the skills the description names
// asks (see SkillList), or the button on the card of one of the project's skills (see
// SkillPill): the description puts the cursor on it, which opens its card, or adds it when
// the description doesn't name it yet.
export class SkillReveal {
  readonly name: string;
  readonly at: number;

  constructor(name: string) {
    this.name = name;
    this.at = performance.now();
  }
}
