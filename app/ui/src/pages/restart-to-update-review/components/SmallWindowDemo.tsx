import { SmallWindowPlan } from '../lib/update-plan/smallWindowPlan';
import { UpdateDemo } from './update-demo/UpdateDemo';

const PLAN = new SmallWindowPlan();

// C: a small window stays on screen until the new version is open.
export function SmallWindowDemo() {
  return <UpdateDemo letter="C" plan={PLAN} />;
}
