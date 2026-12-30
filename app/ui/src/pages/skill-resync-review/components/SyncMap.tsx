import { ChevronRight } from '@mynaui/icons-react';
import { AgeWords } from '@/lib/ageWords';
import { LoopAnimation } from '@/lib/loopAnimation';
import { CopyLine } from '../lib/copyLine';
import { CopyStates } from '../lib/copy-state/copyStates';
import type { DemoSync } from '../lib/demo-sync/demoSync';
import type { DemoHost } from '../lib/interfaces/DemoHost';
import type { DemoSkill } from '../lib/interfaces/DemoSkill';
import type { SkillCopy } from '../lib/interfaces/SkillCopy';
import { CopyNote } from './CopyNote';
import { ResyncAllButton } from './ResyncAllButton';
import { ResyncOneButton } from './ResyncOneButton';
import { SyncIcon } from './SyncIcon';

// Where a skill goes, as a map, as the chat's agent map draws subagents: your version at the left,
// and an arrow from it to each project, under the host it's on, so you see that copies go one way
// and which hosts are out of reach. The arrow is whole, dashed or dotted by how the copy is (see
// CopyLine), and a dot runs along it while it's being copied. Your version stays in the middle of
// what's in view as the projects scroll. Where the map is narrow, it sits over them, and they hang
// from a line down its side.
interface SyncMapProps {
  sync: DemoSync;
  skill: DemoSkill;
}

export function SyncMap({ sync, skill }: SyncMapProps) {
  const hosts = CopyLine.byHost(sync.copiesOf(skill.name));
  return (
    <div data-sync-area tabIndex={-1} className="flex flex-col outline-none @2xl:flex-row">
      <div className="flex shrink-0 items-center @2xl:sticky @2xl:top-[38%] @2xl:bottom-[38%] @2xl:self-center">
        <div className="flex w-full flex-col items-start gap-2 rounded-md border border-border bg-card p-3 @2xl:w-52">
          <div className="min-w-0 max-w-full">
            <p className="truncate text-control font-semibold text-foreground">{skill.name}</p>
            <p className="text-caption text-pretty text-muted-foreground">Your version, changed {AgeWords.inWords(Date.now() - skill.versions[0].changedAt)}</p>
          </div>
          <ResyncAllButton sync={sync} skill={skill.name} main beside />
        </div>
        <span aria-hidden="true" className="hidden h-px w-5 shrink-0 bg-timeline-line @2xl:block" />
      </div>
      <ul className="ml-4 flex min-w-0 flex-1 flex-col @2xl:ml-0">
        {hosts.map(({ host, copies }, index) => (
          <li key={host.name}>
            <HostLabel host={host} offline={copies.every((copy) => copy.state === CopyStates.OFFLINE)} first={index === 0} />
            <ul>
              {copies.map((copy, at) => (
                <MapLine
                  key={copy.project.name}
                  copy={copy}
                  first={index === 0 && at === 0}
                  last={index === hosts.length - 1 && at === copies.length - 1}
                  onResync={() => sync.resync(skill.name, [copy.project.name])}
                />
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}

// A host's name over its projects, with what it is and that it's offline, and the line down the
// side, which goes on past it, but not over the first where your version is at the left.
interface HostLabelProps {
  host: DemoHost;
  offline: boolean;
  first: boolean;
}

function HostLabel({ host, offline, first }: HostLabelProps) {
  return (
    <p className="relative flex h-8 items-end gap-1.5 pb-1 pl-9 text-caption text-muted-foreground">
      <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-px bg-timeline-line ${first ? '@2xl:hidden' : ''}`} />
      <host.Icon size={12} aria-hidden="true" className="mb-0.5 shrink-0" />
      <span className="truncate">
        {host.name}
        {host.kind && <span className="text-passive">, {host.kind}</span>}
        {offline && <span className="text-passive">, offline</span>}
      </span>
    </p>
  );
}

// A project on the map (copy), at the end of its arrow, in a white box 36px tall with the hairline
// edge, 4px apart, with Resync where it would do something (onResync). What there is to say of it
// is at the box's end, or under its name where there's no room for both. first and last are the
// ones where the line down the side starts and ends.
interface MapLineProps {
  copy: SkillCopy;
  first: boolean;
  last: boolean;
  onResync: () => void;
}

function MapLine({ copy, first, last, onResync }: MapLineProps) {
  const { state, project } = copy;
  return (
    <li data-sync-area tabIndex={-1} className="group/line relative flex min-h-10 items-center py-0.5 pl-9 outline-none">
      <span aria-hidden="true" className={`absolute left-0 w-px bg-timeline-line ${first ? 'top-0 @2xl:top-1/2' : 'top-0'} ${last ? 'bottom-1/2' : 'bottom-0'}`} />
      <span aria-hidden="true" className={`absolute top-1/2 left-0 w-7 border-t ${CopyLine.look(state)}`} />
      {state === CopyStates.SYNCING && <CopyingDot />}
      <ChevronRight size={12} aria-hidden="true" className={`absolute top-1/2 left-5.5 -translate-y-1/2 ${CopyLine.arrow(state)}`} />
      <span className="flex min-h-9 min-w-0 flex-1 items-center gap-2 rounded-md border border-border bg-card py-1 pr-1.5 pl-2.5 group-focus-visible/line:outline-2 group-focus-visible/line:outline-ring">
        <SyncIcon state={state} />
        <span className="flex min-w-0 flex-1 flex-col @lg:flex-row @lg:items-center @lg:justify-between @lg:gap-2">
          <span className="truncate text-control font-medium text-foreground">{project.name}</span>
          <span className="flex min-w-0">
            <CopyNote copy={copy} />
          </span>
        </span>
        {state.needsResync && <ResyncOneButton copy={copy} onResync={onResync} />}
      </span>
    </li>
  );
}

// The way a dot runs along a line, from your version to the project.
const RUN: Keyframe[] = [{ transform: 'translateX(0)' }, { transform: 'translateX(22px)' }];

// The dot that runs along a project's line while the skill is being copied there, over and over.
function CopyingDot() {
  const run = LoopAnimation.useLoopAnimation<HTMLSpanElement>(RUN, { duration: 700 });
  return <span ref={run} aria-hidden="true" className="absolute top-1/2 left-0 -mt-[2px] size-1.25 rounded-full bg-working" />;
}
