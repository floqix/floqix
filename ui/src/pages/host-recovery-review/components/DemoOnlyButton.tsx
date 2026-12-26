import type { DemoHost } from '../lib/demo-host/demoHost';

// Does what the app waits for you to do outside it, such as running a command on the host, as a
// demo can't see you do that: "Demo only", and what's done once you press it. Its dashed edge
// tells it from what the option itself has. There's none while nothing is left to do there.
interface DemoOnlyButtonProps {
  host: DemoHost;
}

export function DemoOnlyButton({ host }: DemoOnlyButtonProps) {
  const done = host.outside();
  if (done === undefined) return null;

  function handleClick() {
    host.fixOutside();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="min-h-7 cursor-pointer rounded-md border border-dashed border-ring px-2.5 py-0.5 text-left text-small text-muted-foreground outline-none hover:bg-interactive-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      Demo only: {done}
    </button>
  );
}
