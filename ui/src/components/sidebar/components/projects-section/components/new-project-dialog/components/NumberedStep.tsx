import type { ReactNode } from 'react';
import { CheckCircleSolid } from '@mynaui/icons-react';

// A numbered step of what you do to add a container (ContainerChecklist) or a Linux host
// (AddLinuxHostStep): its number in a 20px near-black badge, outlined in grey while the step
// can't be done yet (waiting), beside its title in 13px semibold, and under that what it
// holds (children), which stays once the step is done. A 1px grey line runs down to the next
// step, but for the last. Once the step is done, a green check pops in over the number from
// 60% of its size over 200ms, and the line turns green, so you see it tick itself off; under
// reduced motion they change at once.
interface NumberedStepProps {
  number: number;
  title: string;
  done?: boolean;
  waiting?: boolean;
  last?: boolean;
  children: ReactNode;
}

export function NumberedStep({ number, title, done = false, waiting = false, last = false, children }: NumberedStepProps) {
  return (
    <li className="grid grid-cols-[20px_minmax(0,1fr)] gap-x-3">
      <div className="flex flex-col items-center">
        {done ? (
          // Its icon has 2px of room around it, so at 24px its circle is the badge's 20px.
          <CheckCircleSolid
            size={24}
            aria-hidden="true"
            className="-m-0.5 shrink-0 animate-in text-success duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] fade-in-0 zoom-in-60 motion-reduce:animate-none"
          />
        ) : (
          <span
            aria-hidden="true"
            className={[
              'grid size-5 shrink-0 place-items-center rounded-full text-caption font-semibold tabular-nums',
              waiting ? 'border border-border text-muted-foreground' : 'bg-primary text-primary-foreground',
            ].join(' ')}
          >
            {number}
          </span>
        )}
        {!last && <span className={`my-1 w-px flex-1 transition-colors duration-200 motion-reduce:transition-none ${done ? 'bg-success' : 'bg-border'}`} />}
      </div>
      <div className={`flex min-w-0 flex-col gap-2 ${last ? '' : 'pb-4'}`}>
        <h3 className={`text-control font-semibold [overflow-wrap:anywhere] ${waiting ? 'text-muted-foreground' : 'text-foreground'}`}>
          <span className="sr-only">
            {done ? 'Done, step' : 'Step'} {number}:{' '}
          </span>
          {title}
        </h3>
        {children}
      </div>
    </li>
  );
}
