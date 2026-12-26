import type { SetupStepState } from '../../../../lib/setupStepStyles.ts';

// A part of a host in a column of its own (see PartCell): how it is (state), pending being
// one that couldn't be checked; its version, or what's wrong with it (words); and the words
// on the link that puts it right (fix), when the app can.
export interface HostPart {
  state: SetupStepState;
  words: string;
  fix?: string;
}
