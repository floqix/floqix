import type { SlashMatch } from '../../../../components/claude-input/components/text-box/lib/interfaces/SlashMatch.ts';

// What a demo's skill menu shows for the /name being typed (see SkillMenu): the skills
// that match it, best first, with the one picked, or that they're still loading or can't
// be read, which it says only while nothing follows the slash yet.
export interface SkillCompletion {
  matches: SlashMatch[];
  picked: SlashMatch | undefined;
  loading: boolean;
  unreadable: string | undefined;
}
