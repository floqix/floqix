import { ButtonPlan } from '../lib/update-plan/buttonPlan';
import { UpdateDemo } from './update-demo/UpdateDemo';

const PLAN = new ButtonPlan();

// A: the banner says how long restarting takes, and the button that Floqix is restarting.
export function ButtonDemo() {
  return <UpdateDemo letter="A" plan={PLAN} />;
}
