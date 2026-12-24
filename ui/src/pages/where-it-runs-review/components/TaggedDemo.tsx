import { useState } from 'react';
import { Box, Monitor, Plus, Servers } from '@mynaui/icons-react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { DemoBar } from '@/pages/where-it-runs-review/components/DemoBar';
import { DemoPopup } from '@/pages/where-it-runs-review/components/DemoPopup';
import { NextStep } from '@/pages/where-it-runs-review/components/NextStep';
import { PlaceRow } from '@/pages/where-it-runs-review/components/PlaceRow';
import type { PickedStep } from '@/pages/where-it-runs-review/lib/interfaces/PickedStep';
import { PickedSteps } from '@/pages/where-it-runs-review/lib/pickedSteps';
import { RunWords } from '@/pages/where-it-runs-review/lib/runWords';
import { SamplePlaces } from '@/pages/where-it-runs-review/lib/samplePlaces';
import { Traits } from '@/pages/where-it-runs-review/lib/traits';

// Option C's demo, one list with tags: New project's first step keeps one list of rows,
// as now, This computer, each container and host added, then Add a container and Add a
// host, and each row ends in a tag for each thing its way of running means (see Traits):
// Stops with Floqix, or Keeps running and Isolated, or Keeps running and Full access.
// Pointing at a tag says what it means in full. A click goes on to what's picked (see
// PickedSteps).
export function TaggedDemo() {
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
        hint="Each row's tags say what its way means. Point at a tag to read it in full."
        someAdded={someAdded}
        onSomeAddedChange={handleSomeAddedChange}
        onStartOver={startOver}
      />
      <DemoPopup
        title={picked?.title ?? 'New project'}
        description={picked?.description ?? 'Its sessions run in Floqix, in a container, or on a host.'}
        back={picked !== null}
        onBack={startOver}
        onClose={startOver}
      >
        {picked ? (
          <NextStep what={picked.what} onCancel={startOver} />
        ) : (
          <div className="flex min-h-0 flex-col">
            <div className="flex flex-col gap-1.5 px-5 pt-1 pb-2">
              <PlaceRow
                icon={<Monitor size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
                name="This computer"
                note={`${RunWords.IN_FLOQIX}, in a folder here`}
                traits={Traits.IN_FLOQIX}
                onClick={() => setPicked(PickedSteps.THIS_COMPUTER)}
              />
              {places.map((place) => (
                <PlaceRow
                  key={place.id}
                  icon={
                    place.kind === 'host' ? (
                      <Servers size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
                    ) : (
                      <Box size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
                    )
                  }
                  name={place.name}
                  note={place.kind === 'host' ? 'Host, over SSH' : 'Container'}
                  traits={Traits.of(place.kind)}
                  offline={place.offline}
                  onClick={() => setPicked(PickedSteps.on(place))}
                />
              ))}
              <PlaceRow
                icon={<Plus size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
                name="Add a container"
                note={RunWords.CONTAINER_SETUP}
                traits={Traits.CONTAINER}
                onClick={() => setPicked(PickedSteps.ADD_CONTAINER)}
              />
              <PlaceRow
                icon={<Plus size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
                name="Add a host"
                note={RunWords.HOST_SETUP}
                traits={Traits.HOST}
                onClick={() => setPicked(PickedSteps.ADD_HOST)}
              />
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
