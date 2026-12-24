import type { ReactNode } from 'react';
import { CheckCircleSolid } from '@mynaui/icons-react';

// A numbered step on a page, as Add a container numbers its own (NewHostSteps): its number
// in a 20px near-black badge, outlined in grey while the step can't be done yet (waiting),
// beside its title in 13px semibold, and under that what it holds (children). Once it's
// done, a green check pops in over the number, and the 1px line down to the next step
// turns green.
interface TickedStepProps {
  number: number;
  title: string;
  done: boolean;
  waiting?: boolean;
  last?: boolean;
  children: ReactNode;
}

export function TickedStep({ number, title, done, waiting = false, last = false, children }: TickedStepProps) {
  let badge = 'bg-primary text-primary-foreground';
  if (waiting) badge = 'border border-border text-muted-foreground';

  return (
    <li className="grid grid-cols-[20px_minmax(0,1fr)] gap-x-3">
      <div className="flex flex-col items-center">
        {done ? (
          <CheckCircleSolid
            size={24}
            aria-hidden="true"
            className="-m-0.5 shrink-0 animate-in text-success duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] fade-in-0 zoom-in-60 motion-reduce:animate-none"
          />
        ) : (
          <span aria-hidden="true" className={`grid size-5 shrink-0 place-items-center rounded-full text-caption font-semibold tabular-nums ${badge}`}>
            {number}
          </span>
        )}
        {!last && <span className={`my-1 w-px flex-1 transition-colors duration-200 motion-reduce:transition-none ${done ? 'bg-success' : 'bg-border'}`} />}
      </div>
      <div className={`flex min-w-0 flex-col gap-2 ${last ? '' : 'pb-4'}`}>
        <h5 className={`text-control font-semibold ${waiting ? 'text-muted-foreground' : 'text-foreground'}`}>
          <span className="sr-only">{done ? 'Done, step' : 'Step'} {number}: </span>
          {title}
        </h5>
        {children}
      </div>
    </li>
  );
}
