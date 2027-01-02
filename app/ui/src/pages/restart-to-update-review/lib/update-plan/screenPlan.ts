import { UpdatingView } from '../../components/UpdatingView';
import { ClosingPlan } from './closingPlan';

// The whole window says that the new version is being installed, for two seconds before Floqix
// restarts, so you can read it, and until it closes.
export class ScreenPlan extends ClosingPlan {
  protected readonly AppView = UpdatingView;
  protected readonly readingTime = 2;
}
