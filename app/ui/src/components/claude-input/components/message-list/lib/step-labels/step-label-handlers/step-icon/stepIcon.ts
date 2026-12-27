// The icon beside a kind of step in its row (see StepRow), from our icon set: a class for
// each kind, such as ReadStepIcon for a file Claude read.
import type { Icon } from '@mynaui/icons-react';

export abstract class StepIcon {
  // The icon's component, which StepRow draws.
  abstract readonly component: Icon;
}
