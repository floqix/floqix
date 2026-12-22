import { UpdateRow } from '@/components/settings-page/components/updates-tab/components/UpdateRow';
import { ToggleSwitch } from '@/pages/in-development-review/components/ToggleSwitch';
import type { FeaturePicks } from '@/pages/in-development-review/lib/featurePicks';
import type { SampleFeature } from '@/pages/in-development-review/lib/SampleFeature';
import { SampleFeatures } from '@/pages/in-development-review/lib/sampleFeatures';

// The card of the sample features in development, drawn as the Updates tab's card is: a
// row for each (FeatureRow), on for those picks has on. Flipping one's switch reports
// which and where it went through onSwitch.
interface FeatureListProps {
  picks: FeaturePicks;
  onSwitch: (id: string, on: boolean) => void;
}

export function FeatureList({ picks, onSwitch }: FeatureListProps) {
  return (
    <div className="flex flex-col overflow-hidden rounded-md bg-card py-1">
      {SampleFeatures.ALL.map((feature, index) => (
        <FeatureRow
          key={feature.id}
          feature={feature}
          on={picks.isOn(feature.id)}
          divided={index > 0}
          onSwitch={onSwitch}
        />
      ))}
    </div>
  );
}

// A feature's row (feature), as a row of the Updates tab's card (UpdateRow): its name
// over what it does in grey, and its switch on the right (ToggleSwitch), on while the
// feature is (on), with the hairline over it when it follows another row (divided).
interface FeatureRowProps {
  feature: SampleFeature;
  on: boolean;
  divided: boolean;
  onSwitch: (id: string, on: boolean) => void;
}

function FeatureRow({ feature, on, divided, onSwitch }: FeatureRowProps) {
  function handleSwitch(next: boolean) {
    onSwitch(feature.id, next);
  }

  return (
    <UpdateRow
      divided={divided}
      label={feature.name}
      detail={feature.what}
      action={<ToggleSwitch on={on} label={feature.name} onSwitch={handleSwitch} />}
    />
  );
}
