import { ScreenPlan } from '../lib/update-plan/screenPlan';
import { UpdateDemo } from './update-demo/UpdateDemo';

const PLAN = new ScreenPlan();

// B: the whole window says that the new version is being installed, until it closes.
export function ScreenDemo() {
  return <UpdateDemo letter="B" plan={PLAN} />;
}
