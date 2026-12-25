import { DemoTable } from './DemoTable';
import { WordCell } from './WordCell';

// Option B, in the Tasks page's table.
export function WordDemo() {
  return <DemoTable Cell={WordCell} />;
}
