import { CodePlan } from '../lib/update-plan/codePlan';
import { UpdateDemo } from './update-demo/UpdateDemo';

const PLAN = new CodePlan();

// D: an update replaces only Floqix's own code, so restarting installs nothing.
export function CodeDemo() {
  return <UpdateDemo letter="D" plan={PLAN} />;
}
