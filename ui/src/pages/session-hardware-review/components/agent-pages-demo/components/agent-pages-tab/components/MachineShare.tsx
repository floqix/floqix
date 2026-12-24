// How much of the local machine's CPU or memory (title) is taken now, on a bar of all there
// is (total): by the session (session), by the rest of the machine, which is what the
// machine has in use (machine) less the session, and what's left, the bar's track. Under
// it, what each colour is, with its figure, written by words; what's left is written over
// it, as that's what says whether there's room for another agent.
//
// Its look: the name in 12px medium grey, with what's free in 12px near-black at the right;
// the bar 8px tall with round ends, the session's part near-black, then, 2px apart, the
// rest's in light grey; under it, 11px grey words, each after an 8px square of its colour.
interface MachineShareProps {
  title: string;
  session: number;
  machine: number;
  total: number;
  words: (value: number) => string;
}

export function MachineShare({ title, session, machine, total, words }: MachineShareProps) {
  const rest = Math.max(0, machine - session);

  return (
    <section aria-label={title} className="@container flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-small font-medium text-muted-foreground">{title}</h3>
        <p className="text-small text-foreground tabular-nums">{words(Math.max(0, total - machine))} free</p>
      </div>
      <div aria-hidden="true" className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-meter-track">
        <span style={{ width: `${(100 * session) / total}%` }} className="bg-primary transition-[width] duration-500 motion-reduce:transition-none" />
        <span style={{ width: `${(100 * rest) / total}%` }} className="bg-passive transition-[width] duration-500 motion-reduce:transition-none" />
      </div>
      <p className="flex items-center gap-4 text-caption whitespace-nowrap text-muted-foreground tabular-nums">
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-2 rounded-[2px] bg-primary" />
          This session {words(session)}
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-2 rounded-[2px] bg-passive" />
          <span>
            Rest <span className="@max-[360px]:hidden">of your local machine </span>
            {words(rest)}
          </span>
        </span>
      </p>
    </section>
  );
}
