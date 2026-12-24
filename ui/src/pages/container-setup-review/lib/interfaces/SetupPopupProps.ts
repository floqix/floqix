import type { PretendSetup } from '../pretendSetup.ts';

// What an option's popup is given: the setup it shows, and where it goes: back to where
// the container runs (onBack), closed (onClose), or on to a project in the container once
// it's ready, or with Claude's sign-in left for later (onContinue).
export interface SetupPopupProps {
  setup: PretendSetup;
  onBack: () => void;
  onClose: () => void;
  onContinue: () => void;
}
