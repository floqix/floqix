import { useState } from 'react';
import { Box, Monitor, Plus, Servers } from '@mynaui/icons-react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { DemoBar } from '@/pages/where-it-runs-review/components/DemoBar';
import { DemoPopup } from '@/pages/where-it-runs-review/components/DemoPopup';
import { NextStep } from '@/pages/where-it-runs-review/components/NextStep';
import { PlaceRow } from '@/pages/where-it-runs-review/components/PlaceRow';
import { WayTile } from '@/pages/where-it-runs-review/components/WayTile';
import type { PickedStep } from '@/pages/where-it-runs-review/lib/interfaces/PickedStep';
import type { SamplePlace } from '@/pages/where-it-runs-review/lib/interfaces/SamplePlace';
import { PickedSteps } from '@/pages/where-it-runs-review/lib/pickedSteps';
import { RunWords } from '@/pages/where-it-runs-review/lib/runWords';
import { SamplePlaces } from '@/pages/where-it-runs-review/lib/samplePlaces';
import { Traits } from '@/pages/where-it-runs-review/lib/traits';

// Where Option D's New project is: picking where its sessions run (computers), picking
// how the app runs Claude on a computer being added (ways), or the step after a pick
// (picked), which goes back to where it came from (after).
type Screen = { kind: 'computers' } | { kind: 'ways' } | { kind: 'picked'; step: PickedStep; after: 'computers' | 'ways' };

// Option D's demo, the computer first: New project's first step lists only where its
// sessions can run, This computer and each computer added, each saying in its note how
// the app runs Claude there, and ends with one Add a computer. How is asked once, when
// a computer is added: Add a computer goes on to two tiles, In a container and Directly,
// each saying what it means (see Traits), which go on to the steps that add a container
// or a host. The back arrow goes back a step.
export function ComputerFirstDemo() {
  const [someAdded, setSomeAdded] = useState(true);
  const [screen, setScreen] = useState<Screen>({ kind: 'computers' });
  const places = someAdded ? SamplePlaces.SOME : SamplePlaces.NONE;

  function startOver() {
    setScreen({ kind: 'computers' });
  }

  function handleSomeAddedChange(next: boolean) {
    setSomeAdded(next);
    startOver();
  }

  function back() {
    if (screen.kind === 'picked' && screen.after === 'ways') setScreen({ kind: 'ways' });
    else startOver();
  }

  // What a computer's row says of how the app runs Claude there, and what that means, in
  // the same order on every row: whether its sessions keep running, then what Claude can
  // reach.
  function noteOf(place: SamplePlace) {
    if (place.kind === 'host') return 'Directly, over SSH · keeps running · full access';
    return `In the app's container${place.name === 'localhost' ? ' here' : ''} · keeps running · isolated`;
  }

  let title = 'New project';
  let description = 'Its sessions run in Floqix here, or keep running on a computer you add.';
  if (screen.kind === 'ways') {
    title = 'Add a computer';
    description = 'How the app runs Claude there. You choose once, for that computer.';
  } else if (screen.kind === 'picked') {
    title = screen.step.title;
    description = screen.step.description;
  }

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="New project asks only where. Add a computer asks how, once for each computer."
        someAdded={someAdded}
        onSomeAddedChange={handleSomeAddedChange}
        onStartOver={startOver}
      />
      <DemoPopup title={title} description={description} back={screen.kind !== 'computers'} onBack={back} onClose={startOver}>
        {screen.kind === 'picked' && <NextStep what={screen.step.what} onCancel={startOver} />}
        {screen.kind !== 'picked' && (
          <div className="flex min-h-0 flex-col">
            {screen.kind === 'computers' && (
              <div className="flex flex-col gap-1.5 px-5 pt-1 pb-2">
                <PlaceRow
                  icon={<Monitor size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
                  name="This computer"
                  note={`${RunWords.IN_FLOQIX} · stops with Floqix · full access`}
                  onClick={() => setScreen({ kind: 'picked', step: PickedSteps.THIS_COMPUTER, after: 'computers' })}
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
                    note={noteOf(place)}
                    offline={place.offline}
                    onClick={() => setScreen({ kind: 'picked', step: PickedSteps.on(place), after: 'computers' })}
                  />
                ))}
                <PlaceRow
                  icon={<Plus size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
                  name="Add a computer"
                  note="This one or another, where sessions keep running when you close Floqix"
                  onClick={() => setScreen({ kind: 'ways' })}
                />
              </div>
            )}
            {screen.kind === 'ways' && (
              <div className="flex flex-col gap-1.5 px-5 pt-1 pb-2">
                <WayTile
                  icon={<Box size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
                  name={RunWords.IN_A_CONTAINER}
                  description={`The app's container, with ${RunWords.CONTAINER_SETUP}.`}
                  traits={Traits.CONTAINER}
                  onClick={() => setScreen({ kind: 'picked', step: PickedSteps.ADD_CONTAINER, after: 'ways' })}
                />
                <WayTile
                  icon={<Servers size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
                  name="Directly"
                  description={`${RunWords.HOST_SETUP}, where the app runs its host server.`}
                  traits={Traits.HOST}
                  onClick={() => setScreen({ kind: 'picked', step: PickedSteps.ADD_HOST, after: 'ways' })}
                />
              </div>
            )}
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
