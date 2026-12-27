import type { Crop } from './interfaces/Crop.ts';

// Crops of the steps that the app goes through by itself in a part of setting a host up, for the
// screenshots/ folder of SetupStepSummary, which draws them (see "A component's crops" in
// CLAUDE.md, in e2e/). Each is of one of the dialog's numbered steps.
export class SetupStepCrops {
  // What SetupStepSummary draws there: its steps, folded or open, with the button that opens
  // them, or a step alone, which has no button.
  private static readonly STEPS = 'div:has(> button[aria-expanded]), h3 ~ p[role="status"] + div';

  // The crop named name, of the steps that get the host server running on the host.
  static ofConnecting(name: string) {
    return SetupStepCrops.inNumberedStep(2, name);
  }

  // The crop named name, of the steps that install Claude Code there.
  static ofInstalling(name: string) {
    return SetupStepCrops.inNumberedStep(3, name);
  }

  // The numbered step goes by "Step 2: …", or "Done, step 2: …" once it's done, after the number
  // in its badge while it isn't.
  private static inNumberedStep(number: number, name: string): Crop {
    const within = { selector: 'li', pattern: new RegExp(`step ${number}: `, 'i') };
    return { component: 'setup-step-summary', name, of: [{ selector: SetupStepCrops.STEPS, within }] };
  }
}
