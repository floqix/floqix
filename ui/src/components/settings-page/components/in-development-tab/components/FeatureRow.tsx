import { Switch } from '@/components/common/Switch';
import { SettingsCardRow } from '@/components/settings-page/components/SettingsCardRow';
import type { FeatureInDevelopment } from '@/lib/interfaces/FeatureInDevelopment';
import { FeaturesInDevelopment } from '@/services/features-in-development/featuresInDevelopment';

// A feature in development's row in Settings' In development tab (feature), drawn as a
// row of a Settings card (SettingsCardRow): its name over what it does in grey, and its
// switch on the right (Switch), which turns it on or off at once and keeps it so (see
// FeaturesInDevelopment), with the hairline over it when it follows another row (divided).
// Screen readers hear the switch by the feature's name.
interface FeatureRowProps {
  feature: FeatureInDevelopment;
  divided: boolean;
}

export function FeatureRow({ feature, divided }: FeatureRowProps) {
  const features = FeaturesInDevelopment.useFeaturesInDevelopment();

  function handleCheckedChange(on: boolean) {
    features.switchTo(feature.id, on);
  }

  return (
    <SettingsCardRow
      divided={divided}
      label={feature.name}
      detail={feature.what}
      action={
        <Switch checked={features.isOn(feature.id)} onCheckedChange={handleCheckedChange} aria-label={feature.name} />
      }
    />
  );
}
