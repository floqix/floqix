import { useState, type ReactNode } from 'react';
import { Box, Monitor, Plus, Servers } from '@mynaui/icons-react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { DemoBar } from '@/pages/where-it-runs-review/components/DemoBar';
import { DemoPopup } from '@/pages/where-it-runs-review/components/DemoPopup';
import { NextStep } from '@/pages/where-it-runs-review/components/NextStep';
import { PlaceRow } from '@/pages/where-it-runs-review/components/PlaceRow';
import type { PickedStep } from '@/pages/where-it-runs-review/lib/interfaces/PickedStep';
import type { Trait } from '@/pages/where-it-runs-review/lib/interfaces/Trait';
import { PickedSteps } from '@/pages/where-it-runs-review/lib/pickedSteps';
import { RunWords } from '@/pages/where-it-runs-review/lib/runWords';
import { SamplePlaces } from '@/pages/where-it-runs-review/lib/samplePlaces';
import { Traits } from '@/pages/where-it-runs-review/lib/traits';

// Option A's demo, grouped by how it runs: New project's first step keeps its rows, under
// three headings, In Floqix, In a container and On a host, each saying once, after its
// name, what that way means (see Traits). Each group lists what's been added of its kind,
// then its own Add row, so with nothing added it's This computer, Add a container and Add
// a host, each under its heading. A click goes on to what's picked (see PickedSteps).
export function GroupedDemo() {
  const [someAdded, setSomeAdded] = useState(true);
  const [picked, setPicked] = useState<PickedStep | null>(null);
  const places = someAdded ? SamplePlaces.SOME : SamplePlaces.NONE;

  function startOver() {
    setPicked(null);
  }

  function handleSomeAddedChange(next: boolean) {
    setSomeAdded(next);
    setPicked(null);
  }

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Each heading says once what its way means. Switch to Nothing added to see New project for someone new."
        someAdded={someAdded}
        onSomeAddedChange={handleSomeAddedChange}
        onStartOver={startOver}
      />
      <DemoPopup
        title={picked?.title ?? 'New project'}
        description={picked?.description ?? 'Where its sessions run.'}
        back={picked !== null}
        onBack={startOver}
        onClose={startOver}
      >
        {picked ? (
          <NextStep what={picked.what} onCancel={startOver} />
        ) : (
          <div className="flex min-h-0 flex-col">
            <div className="flex flex-col gap-4 px-5 pt-1 pb-2">
              <WayGroup name={RunWords.IN_FLOQIX} traits={Traits.IN_FLOQIX}>
                <PlaceRow
                  icon={<Monitor size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
                  name="This computer"
                  note={RunWords.THIS_COMPUTER_NOTE}
                  onClick={() => setPicked(PickedSteps.THIS_COMPUTER)}
                />
              </WayGroup>
              <WayGroup name={RunWords.IN_A_CONTAINER} traits={Traits.CONTAINER}>
                {SamplePlaces.ofKind(places, 'container').map((place) => (
                  <PlaceRow
                    key={place.id}
                    icon={<Box size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
                    name={place.name}
                    note={RunWords.placeNote(place.kind, place.name)}
                    offline={place.offline}
                    onClick={() => setPicked(PickedSteps.on(place))}
                  />
                ))}
                <PlaceRow
                  icon={<Plus size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
                  name="Add a container"
                  note={RunWords.CONTAINER_SETUP}
                  onClick={() => setPicked(PickedSteps.ADD_CONTAINER)}
                />
              </WayGroup>
              <WayGroup name={RunWords.ON_A_HOST} traits={Traits.HOST}>
                {SamplePlaces.ofKind(places, 'host').map((place) => (
                  <PlaceRow
                    key={place.id}
                    icon={<Servers size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
                    name={place.name}
                    note={RunWords.placeNote(place.kind, place.name)}
                    offline={place.offline}
                    onClick={() => setPicked(PickedSteps.on(place))}
                  />
                ))}
                <PlaceRow
                  icon={<Plus size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
                  name="Add a host"
                  note={RunWords.HOST_SETUP}
                  onClick={() => setPicked(PickedSteps.ADD_HOST)}
                />
              </WayGroup>
            </div>
            <div className="flex shrink-0 items-center justify-end gap-2 p-4 pt-3">
              <button type="button" onClick={startOver} className={DIALOG_BUTTONS.secondary}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </DemoPopup>
    </div>
  );
}

// One way of running and its rows: its name, and after it, what the way means, each with
// its icon, wrapping under the name when the popup is too narrow for them, then its rows
// (children), 6px apart, as the step's rows are.
//
// Its look: the name in 12px medium near-black; what it means in 11px grey, each after a
// 12px grey icon, 12px apart.
interface WayGroupProps {
  name: string;
  traits: readonly Trait[];
  children: ReactNode;
}

function WayGroup({ name, traits, children }: WayGroupProps) {
  return (
    <section aria-label={name} className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 px-0.5">
        <h4 className="text-small font-medium text-foreground">{name}</h4>
        {traits.map((trait) => (
          <span key={trait.tag} className="flex items-center gap-1 text-caption text-muted-foreground">
            <trait.Icon size={12} aria-hidden="true" className="shrink-0" />
            {trait.meaning}
          </span>
        ))}
      </div>
      {children}
    </section>
  );
}
