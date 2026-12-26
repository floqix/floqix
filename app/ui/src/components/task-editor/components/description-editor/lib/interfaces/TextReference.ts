import type { SkillReference } from '../../../../lib/interfaces/SkillReference.ts';

// A skill a task's description names in its text rather than as a chip (see
// SkillReferences), and the text it's in, where its start and end are.
export interface TextReference {
  node: Text;
  reference: SkillReference;
}
