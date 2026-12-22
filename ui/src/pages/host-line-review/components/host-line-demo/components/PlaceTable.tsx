import { Fragment } from 'react';
import { Check } from '@mynaui/icons-react';
import { RadioGroup } from 'radix-ui';
import { DemoHosts, type HostPlace, type PrintedAddresses } from '@/pages/host-line-review/lib/demoHosts';

// The table's columns: the radio button, where the host is, the line the snippet prints,
// what the field starts with, and what you do to connect. Kept whole for Tailwind to find.
const COLUMNS = 'grid grid-cols-[14px_minmax(0,0.8fr)_minmax(0,1.3fr)_minmax(0,0.8fr)_minmax(0,1.5fr)] gap-x-4';

// A row: 10px in at the top and bottom, 12px at the sides, filling 4% while pointed at; the
// one picked fills 7%. Changes ease over 150ms. Keyboard focus shows the app's grey
// outline just inside it. Kept whole for Tailwind to find.
const ROW =
  'w-full cursor-pointer items-start border-t border-border px-3 py-2.5 text-left outline-none transition-[background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none data-[state=unchecked]:hover:bg-interactive-hover data-[state=checked]:bg-interactive-active';

// What each place is called in the table.
const PLACE_NAMES: Record<HostPlace, string> = {
  network: 'On your network',
  cloud: 'In a cloud',
  router: "Behind your router, while you're out",
};

// The three places a demo's host can be, as a table, one row each, so the option shows at
// a glance what it asks of you in each: where the host is, the line its snippet prints
// (with the addresses printed), the address and port the field starts with, and what you
// do before Add host reaches it, or a green check when there's nothing to change. The
// rows are radio buttons: the one picked (place) is the place the demo under it shows,
// and picking another goes to onPlaceChange. The arrow keys move between them. It's drawn
// as the popup's snippet is: a white box with a 1px edge and 8px corners, headed by a grey
// band with the columns' names in 11px grey.
interface PlaceTableProps {
  printed: PrintedAddresses;
  place: HostPlace;
  onPlaceChange: (place: HostPlace) => void;
}

export function PlaceTable({ printed, place, onPlaceChange }: PlaceTableProps) {
  // Radix hands back the value of the row picked, which is one of the places.
  function handleValueChange(next: string) {
    const picked = DemoHosts.PLACES.find((each) => each === next);
    if (picked) onPlaceChange(picked);
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <div aria-hidden="true" className={`${COLUMNS} bg-block-header px-3 py-1.5 text-caption text-muted-foreground`}>
        <span />
        <span>Where the host is</span>
        <span>The snippet prints</span>
        <span>The field starts with</span>
        <span>To connect</span>
      </div>
      <RadioGroup.Root value={place} onValueChange={handleValueChange} aria-label="Where the host is" className="flex flex-col">
        {DemoHosts.PLACES.map((each) => (
          <RadioGroup.Item key={each} value={each} className={`${COLUMNS} ${ROW}`}>
            <span className="mt-[3px] grid size-3.5 place-items-center rounded-full border border-muted-foreground in-data-[state=checked]:border-primary">
              <RadioGroup.Indicator className="size-1.5 rounded-full bg-primary" />
            </span>
            <span className="text-control font-medium text-foreground">{PLACE_NAMES[each]}</span>
            <PrintedAddressList addresses={DemoHosts.printedAt(each, printed)} />
            <span className="flex flex-col">
              <span className="font-mono text-small-relaxed break-words text-foreground">{DemoHosts.firstPrinted(each, printed)}</span>
              <span className="text-small text-muted-foreground">port {DemoHosts.PORT}</span>
            </span>
            <ToConnect what={DemoHosts.toConnect(each, printed)} />
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </div>
  );
}

// The start of the line the snippet prints, up to its key: the user, then the addresses
// with their ports, in 12px mono, wrapping after a comma where it doesn't fit.
interface PrintedAddressListProps {
  addresses: string[];
}

function PrintedAddressList({ addresses }: PrintedAddressListProps) {
  return (
    <span className="font-mono text-small-relaxed break-words text-foreground">
      claude@
      {addresses.map((at, index) => (
        <Fragment key={at}>
          {index > 0 && (
            <>
              ,<wbr />
            </>
          )}
          {at}
        </Fragment>
      ))}{' '}
      …
    </span>
  );
}

// What you do to connect (what), in 13px near-black, or, when there's nothing (null), a
// green check and Nothing to change.
interface ToConnectProps {
  what: string | null;
}

function ToConnect({ what }: ToConnectProps) {
  if (what !== null) return <span className="text-control text-foreground">{what}</span>;
  return (
    <span className="inline-flex items-center gap-1.5 text-control font-medium text-foreground">
      <Check size={14} stroke={2} aria-hidden="true" className="shrink-0 text-success" />
      Nothing to change
    </span>
  );
}
