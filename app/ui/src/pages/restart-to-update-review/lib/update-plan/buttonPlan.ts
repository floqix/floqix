import { RestartingView } from '../../components/RestartingView';
import { ClosingPlan } from './closingPlan';

// The banner says how long restarting takes before you select it, and then the button says that Floqix
// is restarting.
export class ButtonPlan extends ClosingPlan {
  override readonly saysHowLong = true;
  protected readonly AppView = RestartingView;
  protected readonly readingTime = 0;
}
