import { useEffect, useRef, useState, type FormEvent } from 'react';
import { DIALOG_BUTTONS, DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { AddHostButtonLabel } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/components/AddHostButtonLabel';
import { HostLine } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/lib/hostLine';
import { DemoHosts, type DemoProblem, type HostPlace, type PrintedAddresses } from '@/pages/host-line-review/lib/demoHosts';
import { HostParts, type FieldProblem, type SshLine } from '@/pages/host-line-review/lib/hostParts';
import { HostFields } from './components/HostFields';
import { PanelFrame } from './components/PanelFrame';
import { PlaceTable } from './components/PlaceTable';
import { PrintedLine } from './components/PrintedLine';

// How long each step of the pretend check takes, in ms, about as long as a step on a home
// network.
const STEP_MS = 700;

// A tab of the popup's, as it looks: 28px tall, 13px medium text. Only Existing host is
// in the demos, so the tabs are drawn, not used. Kept whole for Tailwind to find.
const TAB = 'grid h-7 place-items-center rounded-md text-control font-medium';

// Where the pretend check is: not started; at a step, saying what it does (doing), with
// what comes once it's done (then); connected to the host, named name; or failed, with
// what went wrong.
type DemoCheck =
  | { phase: 'idle' }
  | { phase: 'checking'; doing: string; then: DemoCheck }
  | { phase: 'connected'; name: string }
  | { phase: 'failed'; problem: DemoProblem };

// One option's demo: over it, a table of the three places the host can be, with what the
// option asks of you in each, whose rows pick the place the rest shows (PlaceTable); then
// what the place is, with Start over; then the end of what the host's snippet printed,
// which prints the addresses the option has it print (printed), with a copy button for
// the line; then the Add a host popup, on its Existing host tab, in place, whose field
// splits a line pasted in it into its parts (HostFields). It opens with the line already
// pasted, so the field shows the address the option starts with, as does picking another
// place; Start over, Cancel and the ✕ empty it, as the popup opens, to paste the line
// yourself. Add host checks the address and the port, then pretends to reach the host
// from your laptop, as the app would, a step at a time: the button turns into a spinner
// and Connecting…, the fields take no input, Cancel turns into Stop, and beside the
// buttons a line says each step as it comes, then that it connected, or what went wrong
// and what to do, in the app's words, with Try again. A whole line typed rather than
// pasted splits on Add host, for you to check before it reaches the host.
interface HostLineDemoProps {
  printed: PrintedAddresses;
}

export function HostLineDemo({ printed }: HostLineDemoProps) {
  const [place, setPlace] = useState<HostPlace>('network');
  // The line pasted, once it has split: at first, the line the snippet printed.
  const [line, setLine] = useState<SshLine | undefined>(() => HostParts.read(DemoHosts.line('network', printed)));
  const [address, setAddress] = useState(() => line?.addresses[0]?.host ?? '');
  const [port, setPort] = useState(() => String(line?.addresses[0]?.port ?? ''));
  const [problem, setProblem] = useState<FieldProblem | undefined>(undefined);
  const [check, setCheck] = useState<DemoCheck>({ phase: 'idle' });
  const addRef = useRef<HTMLButtonElement>(null);
  const busy = check.phase === 'checking' || check.phase === 'connected';

  // Each step of the pretend check takes a moment, then gives way to what comes after it.
  useEffect(() => {
    if (check.phase !== 'checking') return undefined;
    const timer = window.setTimeout(() => setCheck(check.then), STEP_MS);
    return () => window.clearTimeout(timer);
  }, [check]);

  // The popup as it opens: empty, with nothing checked.
  function startOver() {
    setAddress('');
    setPort('');
    setLine(undefined);
    setProblem(undefined);
    setCheck({ phase: 'idle' });
  }

  // A change to a field puts the popup back as it was before Add host, as the app does
  // once a check has failed.
  function changed() {
    setProblem(undefined);
    if (check.phase === 'failed') setCheck({ phase: 'idle' });
  }

  // The line goes into the fields: its first address and that address's port, with the
  // rest of the line kept, to show and to offer.
  function split(pasted: SshLine | undefined) {
    const [first] = pasted?.addresses ?? [];
    setLine(pasted);
    setAddress(first?.host ?? '');
    setPort(first ? String(first.port) : '');
    setProblem(undefined);
    setCheck({ phase: 'idle' });
  }

  // Pretends to reach the host at address on port, from your laptop, as the app would:
  // reaching it, then signing in over SSH.
  function checkHost(at: string, on: number) {
    const found = DemoHosts.reach(place, at, on);
    const signIn: DemoCheck = { phase: 'checking', doing: 'Signing in over SSH…', then: { phase: 'connected', name: at } };
    setCheck({ phase: 'checking', doing: `Reaching ${at} on port ${on}…`, then: found ? { phase: 'failed', problem: found } : signIn });
  }

  // Pretends to look for the app's container on your laptop, which has none.
  function checkThisComputer() {
    setCheck({ phase: 'checking', doing: "Finding the app's container on this computer…", then: { phase: 'failed', problem: DemoHosts.reachThisComputer() } });
  }

  // Another place shows with its snippet's line already pasted.
  function handlePlaceChange(next: HostPlace) {
    setPlace(next);
    split(HostParts.read(DemoHosts.line(next, printed)));
  }

  function handleStartOver() {
    startOver();
  }

  function handleAddressChange(next: string) {
    setAddress(next);
    changed();
  }

  function handlePortChange(next: string) {
    setPort(next);
    changed();
  }

  function handleLinePaste(pasted: SshLine) {
    split(pasted);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const at = address.trim();
    const target = HostLine.read(at);
    if ('kind' in target) {
      if (target.kind === 'ssh') split(target);
      else checkThisComputer();
      return;
    }
    const found: FieldProblem | undefined = line ? HostParts.problemWith(line, at, port) : { field: 'address', text: target.problem };
    setProblem(found);
    if (found) return;
    // The fields take no input while the host is checked, so the keyboard waits on Add
    // host, which becomes Try again should the check fail.
    addRef.current?.focus();
    checkHost(at, Number(port));
  }

  // Cancel puts the popup back as it opens, as closing it and opening it again would;
  // while a check is under way, it's Stop, which ends the check.
  function handleCancel() {
    if (check.phase === 'checking') setCheck({ phase: 'idle' });
    else startOver();
  }

  let label: 'add' | 'connecting' | 'connected' | 'retry' = 'add';
  if (check.phase === 'checking') label = 'connecting';
  else if (check.phase === 'connected') label = 'connected';
  else if (check.phase === 'failed') label = 'retry';

  const printedAddresses = (line?.addresses ?? []).map((each) => ({ address: each.host, kind: DemoHosts.kindOf(place, each.host) }));

  return (
    <div className="flex flex-col gap-3">
      <PlaceTable printed={printed} place={place} onPlaceChange={handlePlaceChange} />
      <div className="mt-2 flex items-center justify-between gap-3">
        <p className="text-small-relaxed text-muted-foreground">{DemoHosts.about(place)}</p>
        <button type="button" onClick={handleStartOver} className={DIALOG_BUTTONS_SMALL.secondary}>
          Start over
        </button>
      </div>
      <PrintedLine line={DemoHosts.line(place, printed)} />
      <div className="flex justify-center rounded-lg bg-sidebar px-6 py-8">
        <PanelFrame title="Add a host" description="A computer that runs the app's container, for your projects' sessions." onClose={startOver}>
          <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-col">
            <div aria-hidden="true" className="mx-5 mt-1 grid shrink-0 grid-cols-2 gap-0.5 rounded-lg bg-secondary p-0.5">
              <span className={`${TAB} bg-card text-foreground shadow-elevation-sm`}>Existing host</span>
              <span className={`${TAB} text-muted-foreground`}>New host</span>
            </div>
            <div inert={busy} className="px-5 pt-5 pb-2">
              <HostFields
                address={address}
                port={port}
                line={line}
                printed={printedAddresses}
                hint="localhost for the container on this computer, or the line its snippet printed on another."
                problem={problem}
                onAddressChange={handleAddressChange}
                onPortChange={handlePortChange}
                onLinePaste={handleLinePaste}
              />
            </div>
            <div className="flex shrink-0 items-center gap-3 p-4 pt-3">
              <p role="status" className="min-w-0 flex-1 pl-1 text-small-relaxed text-muted-foreground">
                {check.phase === 'checking' && (
                  <span key={check.doing} className="animate-in fade-in-0 duration-150 motion-reduce:animate-none">
                    {check.doing}
                  </span>
                )}
                {check.phase === 'connected' && `Connected to ${check.name}.`}
                {check.phase === 'failed' && (
                  <span className="animate-in fade-in-0 duration-150 motion-reduce:animate-none">
                    <span className="text-destructive">{check.problem.what}</span> {check.problem.fix}
                  </span>
                )}
              </p>
              <div className="flex shrink-0 items-center gap-2">
                <button type="button" onClick={handleCancel} className={DIALOG_BUTTONS.secondary}>
                  {check.phase === 'checking' ? 'Stop' : 'Cancel'}
                </button>
                <button ref={addRef} type="submit" aria-disabled={busy} className={DIALOG_BUTTONS.primary}>
                  <AddHostButtonLabel shown={label} />
                </button>
              </div>
            </div>
          </form>
        </PanelFrame>
      </div>
    </div>
  );
}
