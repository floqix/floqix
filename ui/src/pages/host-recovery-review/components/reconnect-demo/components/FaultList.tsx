import { DemoHosts } from '../../../lib/demoHosts';

// What really went wrong on each of the demo's hosts, in a grey box over the page, as the design
// has the page itself say only that something is.
export function FaultList() {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-border bg-block-header px-3 py-2 text-small-relaxed">
      <p className="font-medium text-foreground">What went wrong on each, which the page doesn't say</p>
      <ul className="flex flex-col text-muted-foreground">
        {DemoHosts.ALL.map((host) => (
          <li key={host.id}>
            <span className="font-medium text-foreground">{host.name}</span>: {host.wrong}
          </li>
        ))}
      </ul>
    </div>
  );
}
