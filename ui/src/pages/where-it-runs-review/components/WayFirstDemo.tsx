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

// Where Option B's New project is: picking how its sessions run (ways), picking which
// container or host (list, of a kind), or the step after a pick (picked), which goes back
// to where it came from (after).
type Screen =
  | { kind: 'ways' }
  | { kind: 'list'; of: SamplePlace['kind'] }
  | { kind: 'picked'; step: PickedStep; after: 'ways' | SamplePlace['kind'] };

// Option B's demo, how it runs first: New project's first step is three tiles, In
// Floqix, In a container and On a host, each saying what it is and, a line each, what it
// means (see Traits), with the names of the ones of its kind already added. In Floqix goes
// on to the name; a container or a host goes on to a second step that lists those added,
// with Add at the end, or, while there are none, straight to adding one. The back arrow
// goes back a step.
export function WayFirstDemo() {
  const [someAdded, setSomeAdded] = useState(true);
  const [screen, setScreen] = useState<Screen>({ kind: 'ways' });
  const places = someAdded ? SamplePlaces.SOME : SamplePlaces.NONE;

  function startOver() {
    setScreen({ kind: 'ways' });
  }

  function handleSomeAddedChange(next: boolean) {
    setSomeAdded(next);
    startOver();
  }

  // A container or a host goes on to the ones added, or to adding one while there are
  // none.
  function pickWay(kind: SamplePlace['kind']) {
    if (SamplePlaces.ofKind(places, kind).length > 0) setScreen({ kind: 'list', of: kind });
    else setScreen({ kind: 'picked', step: PickedSteps.add(kind), after: 'ways' });
  }

  function back() {
    if (screen.kind === 'picked' && screen.after !== 'ways') setScreen({ kind: 'list', of: screen.after });
    else startOver();
  }

  // The names of the ones of a kind added, for its tile.
  function addedOf(kind: SamplePlace['kind']) {
    const names = SamplePlaces.ofKind(places, kind).map((place) => place.name);
    return names.length > 0 ? names.join(', ') : undefined;
  }

  let title = 'New project';
  let description = 'How its sessions run.';
  if (screen.kind === 'list') {
    title = screen.of === 'host' ? RunWords.ON_A_HOST : RunWords.IN_A_CONTAINER;
    description = screen.of === 'host' ? 'Which host its sessions run on.' : 'Which container its sessions run in.';
  } else if (screen.kind === 'picked') {
    title = screen.step.title;
    description = screen.step.description;
  }

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Pick a way first. In a container and On a host then list the ones added, or go straight to adding one."
        someAdded={someAdded}
        onSomeAddedChange={handleSomeAddedChange}
        onStartOver={startOver}
      />
      <DemoPopup title={title} description={description} back={screen.kind !== 'ways'} onBack={back} onClose={startOver}>
        {screen.kind === 'picked' && <NextStep what={screen.step.what} onCancel={startOver} />}
        {screen.kind !== 'picked' && (
          <div className="flex min-h-0 flex-col">
            {screen.kind === 'ways' && (
              <div className="flex flex-col gap-1.5 px-5 pt-1 pb-2">
                <WayTile
                  icon={<Monitor size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
                  name={RunWords.IN_FLOQIX}
                  description="On this computer, in a folder here, picked with Browse…"
                  traits={Traits.IN_FLOQIX}
                  onClick={() => setScreen({ kind: 'picked', step: PickedSteps.THIS_COMPUTER, after: 'ways' })}
                />
                <WayTile
                  icon={<Box size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
                  name={RunWords.IN_A_CONTAINER}
                  added={addedOf('container')}
                  description={`The app's container, with ${RunWords.CONTAINER_SETUP}.`}
                  traits={Traits.CONTAINER}
                  onClick={() => pickWay('container')}
                />
                <WayTile
                  icon={<Servers size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
                  name={RunWords.ON_A_HOST}
                  added={addedOf('host')}
                  description={`${RunWords.HOST_SETUP}, where the app runs its host server.`}
                  traits={Traits.HOST}
                  onClick={() => pickWay('host')}
                />
              </div>
            )}
            {screen.kind === 'list' && (
              <div className="flex flex-col gap-1.5 px-5 pt-1 pb-2">
                {SamplePlaces.ofKind(places, screen.of).map((place) => (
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
                    note={RunWords.placeNote(place.kind, place.name)}
                    offline={place.offline}
                    onClick={() => setScreen({ kind: 'picked', step: PickedSteps.on(place), after: place.kind })}
                  />
                ))}
                <PlaceRow
                  icon={<Plus size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
                  name={screen.of === 'host' ? 'Add a host' : 'Add a container'}
                  note={screen.of === 'host' ? RunWords.HOST_SETUP : RunWords.CONTAINER_SETUP}
                  onClick={() => setScreen({ kind: 'picked', step: PickedSteps.add(screen.of), after: screen.of })}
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
