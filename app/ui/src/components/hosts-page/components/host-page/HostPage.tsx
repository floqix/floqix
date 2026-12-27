import { useEffect, useRef, type createRef } from 'react';
import { ChevronLeft } from '@mynaui/icons-react';
import { CardSection } from '@/components/common/CardSection';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { HostActionsMenu } from '@/components/hosts-page/components/HostActionsMenu';
import { HostIcon } from '@/components/hosts-page/components/HostIcon';
import { HostChecks } from '@/components/hosts-page/lib/hostChecks';
import type { HostCheck } from '@/components/hosts-page/lib/interfaces/HostCheck';
import type { HostListing } from '@/components/hosts-page/lib/interfaces/HostListing';
import { Availabilities } from '@/lib/availability/availabilities';
import { ColumnArea } from '@/lib/columnArea';
import { HostHealths } from '@/services/hostHealths';
import { HostSignIns } from '@/services/hostSignIns';
import { HostStatuses } from '@/services/hostStatuses';
import { CheckedLine } from './components/CheckedLine';
import { CheckLine } from './components/CheckLine';
import { HostFacts } from './components/HostFacts';
import { OutdatedNote } from './components/OutdatedNote';
import { ClaudeGroup } from '@/components/hosts-page/lib/check-group/claudeGroup';
import { FloqixGroup } from '@/components/hosts-page/lib/check-group/floqixGroup';
import { MachineGroup } from '@/components/hosts-page/lib/check-group/machineGroup';

// The groups the checks are in, each named at its left for what needs it: the app, Claude, or
// everything that runs on the machine.
const GROUPS = [FloqixGroup.GROUP, ClaudeGroup.GROUP, MachineGroup.GROUP];

// A host's page (listing), which a click on its row opens in the Hosts page's place, as the user
// picked from a design review: its name, kind and address, its status and version (HostFacts),
// then everything that's checked of it (checks, see HostChecks) in one card, always in the same
// place, each with what it found (CheckLine). What's wrong is red where it stands in the list,
// with what to do about it under it, and Reconnect where that does it (onReconnect). The user
// left the host's sessions and projects out of it.
//
// The host checks itself as the page opens, and again with Check again, which has the app try to
// reach it too while it can't (CheckedLine). The page says so when the host server there is too
// old to say all of this (OutdatedNote), with its update (onUpdate).
//
// Hosts, over the page, goes back to the table (onBack), and across from it is the row's ⋮
// (HostActionsMenu). As the page opens, the name takes the focus, so that the keyboard goes on
// from there and a screen reader says where you are, and again once Reconnect or Update to has
// gone.
//
// Its look is a task's page's: a quiet button with a chevron before it in a 40px bar across the
// top, and under it a page that scrolls on its own, in the panel's column (centre-column). The
// name is in the pages' 21px semibold heading, which wraps, as it's where you can read a long
// one whole, over its kind and address in 13px grey. The groups are parted by hairlines, each
// with its name in 13px grey in a column at the left, or over its checks in a narrow window.
interface HostPageProps {
  listing: HostListing;
  checks: HostCheck[];
  onReconnect: (returnFocusTo: ReturnType<typeof createRef<HTMLElement>>) => void;
  onUpdate: (returnFocusTo: ReturnType<typeof createRef<HTMLElement>>) => void;
  onNewProject: () => void;
  onRemove: () => void;
  onBack: () => void;
}

export function HostPage({ listing, checks, onReconnect, onUpdate, onNewProject, onRemove, onBack }: HostPageProps) {
  const statuses = HostStatuses.useHostStatuses();
  const healths = HostHealths.useHostHealths();
  const signIns = HostSignIns.useHostSignIns();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const { id, host, kind, name, where, status, said, update } = listing;
  const health = healths.healthOf(id);
  const unsaid = HostChecks.unsaidBy(health);
  const askingClaude = status !== Availabilities.OFFLINE && signIns.stateOf(id)?.step === 'checking';
  const checking = status === Availabilities.CONNECTING || status === Availabilities.CHECKING || health?.checking === true || askingClaude;

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    healths.check(id);
  }, []);

  function handleBack() {
    onBack();
  }

  function handleReconnect() {
    onReconnect(headingRef);
  }

  function handleUpdate() {
    onUpdate(headingRef);
  }

  // Claude there is asked about its sign-in too, as the health checks don't say which account
  // it's signed in to.
  function handleCheckAgain() {
    healths.check(id);
    if (!host) return;
    if (status === Availabilities.OFFLINE) statuses.retry(id);
    else signIns.check(id);
  }

  return (
    <section aria-label={name} className="flex h-full min-h-0 flex-col">
      <div className="flex h-10 shrink-0 items-center justify-between pr-4 pl-2">
        <button type="button" onClick={handleBack} className={PageButtons.QUIET_SM}>
          <ChevronLeft size={14} aria-hidden="true" />
          Hosts
        </button>
        <HostActionsMenu listing={listing} onNewProject={onNewProject} onRemove={onRemove} />
      </div>
      <div
        ref={ColumnArea.ref}
        className="relative min-h-0 flex-1 overflow-y-auto pr-8.5 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]"
      >
        <div className="centre-column @container flex flex-col gap-6 pt-8 pb-10">
          <header className="flex flex-col gap-1">
            <div className="flex min-w-0 items-start gap-2.5">
              <span className="flex h-[26px] items-center">
                <HostIcon kind={kind} large />
              </span>
              <h1 ref={headingRef} tabIndex={-1} className="min-w-0 text-heading [overflow-wrap:anywhere] text-foreground outline-none">
                {name}
              </h1>
            </div>
            <p className="text-control text-muted-foreground [overflow-wrap:anywhere]">{where}</p>
          </header>
          <HostFacts listing={listing} onUpdate={handleUpdate} />
          <CardSection
            title="Health"
            description={unsaid && <OutdatedNote unsaid={unsaid} version={said?.version} update={update} onUpdate={handleUpdate} />}
            action={!(host && HostStatuses.neverSetUp(host)) && <CheckedLine at={health?.checkedAt} checking={checking} onCheckAgain={handleCheckAgain} />}
          >
            {GROUPS.map((group) => (
              <section key={group.name()} aria-label={group.name()} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 px-4 py-3 @max-lg:grid-cols-1 @max-lg:gap-y-1.5">
                <h3 className="text-control text-muted-foreground">{group.name()}</h3>
                <ul className="flex min-w-0 flex-col gap-2">
                  {checks
                    .filter((check) => check.group === group)
                    .map((check) => (
                      <li key={check.name}>
                        <CheckLine check={check} onReconnect={handleReconnect} />
                      </li>
                    ))}
                </ul>
              </section>
            ))}
          </CardSection>
        </div>
      </div>
    </section>
  );
}
