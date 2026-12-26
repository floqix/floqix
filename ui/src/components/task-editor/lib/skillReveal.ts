// A skill to show in a task's description (name), asked for at a moment (at), so the same
// one can be asked for again, as clicking it in the list of the task's skills asks (see
// SkillList): the description puts the cursor on it, which opens its card.
export class SkillReveal {
  readonly name: string;
  readonly at: number;

  constructor(name: string) {
    this.name = name;
    this.at = performance.now();
  }
}
