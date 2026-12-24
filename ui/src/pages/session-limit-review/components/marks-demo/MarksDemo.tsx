import { MarkColumn } from './components/MarkColumn';

// Options 1, 2 and 3 side by side: the same moment in the same project, still but for the
// spinners, with each mark on the sessions that wait their turn.
export function MarksDemo() {
  return (
    <div className="grid grid-cols-3 gap-4">
      <MarkColumn mark="clock" label="1. Clock" />
      <MarkColumn mark="hourglass" label="2. Hourglass" />
      <MarkColumn mark="place" label="3. Number, its place in line" />
    </div>
  );
}
