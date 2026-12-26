import { DemoHost } from '../lib/demo-host/demoHost';
import { CheckLine } from './check-line/CheckLine';

// Every check of what has to work on a host, in the order each needs the one before, with what
// puts it right under the one that doesn't.
interface CheckListProps {
  host: DemoHost;
}

export function CheckList({ host }: CheckListProps) {
  return (
    <ol aria-label={`What has to work on ${host.words.name}`} className="flex flex-col gap-px">
      {DemoHost.PARTS.map((part) => (
        <li key={part}>
          <CheckLine host={host} part={part} />
        </li>
      ))}
    </ol>
  );
}
