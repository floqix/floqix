import { CopyStates } from '../copy-state/copyStates';
import type { DemoSkill } from '../interfaces/DemoSkill';
import type { SkillCopy } from '../interfaces/SkillCopy';

// What a demo starts from: some projects out of sync (SomeOutOfSync), as every demo does until
// you pick another; every project synced (AllSynced); 24 projects (ManyProjects); or none
// (NoProjects). DemoScenarios has one of each.
export abstract class DemoScenario {
  // What it's called, over the demo.
  abstract readonly label: string;

  // Each project's copy of skill, those that need something first, in the order that the demo
  // keeps them in, so that none jumps as it resyncs.
  abstract copiesOf(skill: DemoSkill): SkillCopy[];

  // copies with those that need a resync first, and those on a host that's offline last.
  protected static inOrder(copies: SkillCopy[]) {
    const rank = ({ state }: SkillCopy) => (state.needsResync ? 0 : state === CopyStates.OFFLINE ? 2 : 1);
    return copies.toSorted((a, b) => rank(a) - rank(b));
  }
}
