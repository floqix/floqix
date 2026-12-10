import { useState, type FormEvent } from 'react';
import { ChevronRight, Plus, Servers } from '@mynaui/icons-react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { HostSetup, type HostSystem } from '../lib/hostSetup';
import { AddedNote } from './AddedNote';
import { DemoStage } from './DemoStage';
import { IpField } from './IpField';
import { OsPicker } from './OsPicker';
import { PanelFrame } from './PanelFrame';
import { SetupSnippet } from './SetupSnippet';

// The popup's pages: the choice, an existing host's address, and a new host's three
// steps.
type Page = 'choose' | 'existing' | 'system' | 'snippet' | 'connect';

// Each page's title and description, and for a new host's steps, which one it is.
const PAGES: Record<Page, { title: string; description: string; step?: number }> = {
  choose: { title: 'Add a host', description: "Does the computer run the app's container yet?" },
  existing: { title: 'Add an existing host', description: "A computer that already runs the app's container." },
  system: { title: 'Set up a new host', description: 'Step 1 of 3: pick the system it runs.', step: 1 },
  snippet: { title: 'Set up a new host', description: 'Step 2 of 3: start the container on it.', step: 2 },
  connect: { title: 'Set up a new host', description: 'Step 3 of 3: connect to it.', step: 3 },
};

// The page Back goes to from each page.
const BACK: Record<Page, Page> = { choose: 'choose', existing: 'choose', system: 'choose', snippet: 'system', connect: 'snippet' };

// Option B: Add a host opens on the choice, Existing host or New host, each a row with
// a line on what it means. Existing host goes to the IP address. New host goes through
// three pages, with a bar of three under the title for how far it's got: pick the
// system, then the snippet for it, then the IP address. Back goes a page back, and Next
// on, once the page has what it asks. Add host, or Enter in the field, checks the
// address and shows the host added (AddedNote); otherwise it says under the field what's
// wrong. Cancel or the ✕ starts it over, as closing it and opening it again would.
export function WizardDemo() {
  const [page, setPage] = useState<Page>('choose');
  const [system, setSystem] = useState<HostSystem | undefined>(undefined);
  const [address, setAddress] = useState('');
  const [problem, setProblem] = useState<string | undefined>(undefined);
  const [added, setAdded] = useState<string | undefined>(undefined);
  const { title, description, step } = PAGES[page];

  function handleAddressChange(next: string) {
    setAddress(next);
    setProblem(undefined);
  }

  function handleBack() {
    setPage(BACK[page]);
  }

  // Next on the steps before the last, and Add host on the pages that ask for the address.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (page === 'system') {
      if (system) setPage('snippet');
      return;
    }
    if (page === 'snippet') {
      setPage('connect');
      return;
    }
    const found = HostSetup.problemWith(address);
    setProblem(found);
    if (!found) setAdded(address.trim());
  }

  function handleStartOver() {
    setPage('choose');
    setSystem(undefined);
    setAddress('');
    setProblem(undefined);
    setAdded(undefined);
  }

  const asksAddress = page === 'existing' || page === 'connect';

  return (
    <DemoStage>
      {added ? (
        <AddedNote address={added} onStartOver={handleStartOver} />
      ) : (
        <PanelFrame title={title} description={description} onClose={handleStartOver}>
          {step && (
            <div aria-hidden="true" className="flex gap-1 px-5 pb-3">
              {[1, 2, 3].map((each) => (
                <span key={each} className={`h-1 flex-1 rounded-full ${each <= step ? 'bg-primary' : 'bg-meter-track'}`} />
              ))}
            </div>
          )}
          <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-col">
            <div className="flex min-h-0 flex-col gap-5 px-5 pt-1 pb-2">
              {page === 'choose' && (
                <div className="overflow-hidden rounded-md border border-border">
                  <WayRow
                    Icon={Servers}
                    title="Existing host"
                    text="It already runs the container. You'll give its IP address."
                    onPick={() => setPage('existing')}
                  />
                  <WayRow
                    Icon={Plus}
                    title="New host"
                    text="Set it up step by step: its system, a snippet to paste on it, then its IP address."
                    onPick={() => setPage('system')}
                  />
                </div>
              )}
              {page === 'existing' && <IpField value={address} hint="It already runs the container." problem={problem} onChange={handleAddressChange} />}
              {page === 'system' && <OsPicker value={system} onChange={setSystem} />}
              {page === 'snippet' && system && <SetupSnippet system={system} />}
              {page === 'connect' && (
                <IpField value={address} hint="The address the snippet printed at its end." problem={problem} onChange={handleAddressChange} />
              )}
            </div>
            <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-3">
              {page === 'choose' ? (
                <button type="button" onClick={handleStartOver} className={DIALOG_BUTTONS.secondary}>
                  Cancel
                </button>
              ) : (
                <>
                  <button type="button" onClick={handleBack} className={DIALOG_BUTTONS.secondary}>
                    Back
                  </button>
                  <button type="submit" disabled={page === 'system' && !system} className={DIALOG_BUTTONS.primary}>
                    {asksAddress ? 'Add host' : 'Next'}
                  </button>
                </>
              )}
            </div>
          </form>
        </PanelFrame>
      )}
    </DemoStage>
  );
}

// A way to add a host, on the first page: its icon, 16px grey, its name in 14px medium
// over what it means in 12px grey, and a chevron at the right end. The row fills 4% while
// pointed at or focused, and 7% while pressed; a click calls onPick.
interface WayRowProps {
  Icon: typeof Servers;
  title: string;
  text: string;
  onPick: () => void;
}

function WayRow({ Icon, title, text, onPick }: WayRowProps) {
  function handleClick() {
    onPick();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="flex w-full cursor-pointer items-center gap-3 border-b border-border px-3 py-3 text-left outline-none transition-[background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] last:border-0 hover:bg-interactive-hover focus-visible:bg-interactive-hover active:bg-interactive-active motion-reduce:transition-none"
    >
      <Icon size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-label font-medium text-foreground">{title}</span>
        <span className="text-small text-muted-foreground">{text}</span>
      </span>
      <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
    </button>
  );
}
