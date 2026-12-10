import { useState, type FormEvent } from 'react';
import { Tabs } from 'radix-ui';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { HostSetup, type HostSystem } from '../lib/hostSetup';
import { AddedNote } from './AddedNote';
import { DemoStage } from './DemoStage';
import { IpField } from './IpField';
import { NewHostSteps } from './NewHostSteps';
import { PanelFrame } from './PanelFrame';

// A tab: 28px tall, 13px medium text, grey until it's the one open, which is white with
// a 1px shadow under it and near-black text. Keyboard focus shows the app's grey outline
// 2px out. Kept whole for Tailwind to find.
const TAB =
  'h-7 cursor-pointer rounded-md text-control font-medium outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-elevation-sm data-[state=inactive]:text-muted-foreground data-[state=inactive]:hover:text-foreground';

// Option A: Add a host, with Existing host and New host as two tabs across its top, in a
// light grey track. Existing host is the IP address alone. New host is the three steps
// on one page (NewHostSteps). Add host, or Enter in the field, checks the address and
// shows the host added (AddedNote); otherwise it says under the field what's wrong.
// Cancel or the ✕ starts it over, as closing it and opening it again would.
export function TabsDemo() {
  const [way, setWay] = useState('existing');
  const [system, setSystem] = useState<HostSystem | undefined>(undefined);
  const [address, setAddress] = useState('');
  const [problem, setProblem] = useState<string | undefined>(undefined);
  const [added, setAdded] = useState<string | undefined>(undefined);

  function handleAddressChange(next: string) {
    setAddress(next);
    setProblem(undefined);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = HostSetup.problemWith(address);
    setProblem(found);
    if (!found) setAdded(address.trim());
  }

  function handleStartOver() {
    setWay('existing');
    setSystem(undefined);
    setAddress('');
    setProblem(undefined);
    setAdded(undefined);
  }

  return (
    <DemoStage>
      {added ? (
        <AddedNote address={added} onStartOver={handleStartOver} />
      ) : (
        <PanelFrame title="Add a host" description="A computer that runs the app's container, for your projects' sessions." onClose={handleStartOver}>
          <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-col">
            <Tabs.Root value={way} onValueChange={setWay} className="flex min-h-0 flex-col gap-5 px-5 pt-1 pb-2">
              <Tabs.List aria-label="Which host" className="grid grid-cols-2 gap-0.5 rounded-lg bg-secondary p-0.5">
                <Tabs.Trigger value="existing" className={TAB}>
                  Existing host
                </Tabs.Trigger>
                <Tabs.Trigger value="new" className={TAB}>
                  New host
                </Tabs.Trigger>
              </Tabs.List>
              <Tabs.Content value="existing" className="outline-none">
                <IpField value={address} hint="It already runs the container." problem={problem} onChange={handleAddressChange} />
              </Tabs.Content>
              <Tabs.Content value="new" className="outline-none">
                <NewHostSteps system={system} address={address} problem={problem} onSystemChange={setSystem} onAddressChange={handleAddressChange} />
              </Tabs.Content>
            </Tabs.Root>
            <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-3">
              <button type="button" onClick={handleStartOver} className={DIALOG_BUTTONS.secondary}>
                Cancel
              </button>
              <button type="submit" className={DIALOG_BUTTONS.primary}>
                Add host
              </button>
            </div>
          </form>
        </PanelFrame>
      )}
    </DemoStage>
  );
}
