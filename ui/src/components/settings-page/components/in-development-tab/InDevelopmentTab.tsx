import { SettingsCardRow } from '@/components/settings-page/components/SettingsCardRow';
import { FeaturesInDevelopment } from '@/services/features-in-development/featuresInDevelopment';
import { FeatureRow } from './components/FeatureRow';

// Settings' In development tab: the features merged before they're finished (see
// FeaturesInDevelopment), each with its switch (FeatureRow), off until you turn it on, as
// the user picked in a design review. Its heading says they're still being built, in
// early development and may not fully work yet. While nothing is in development, the card
// says so.
//
// Its look is the Updates tab's: "In development" in 14px medium, what it's for in 13px
// grey under it, then white rows on a card with 6px corners, each with its words on the
// left and its switch on the right, and a hairline between rows (SettingsCardRow).
export function InDevelopmentTab() {
  return (
    <section aria-label="In development" className="flex flex-col gap-3">
      <div className="flex flex-col gap-1 px-4">
        <h2 className="text-label font-medium text-foreground">In development</h2>
        <p className="text-control text-pretty text-muted-foreground">
          Features still being built. They're in early development and may not fully work yet, so each stays off
          until you turn it on.
        </p>
      </div>
      <div className="flex flex-col overflow-hidden rounded-md bg-card py-1">
        {FeaturesInDevelopment.ALL.length > 0 ? (
          FeaturesInDevelopment.ALL.map((feature, index) => (
            <FeatureRow key={feature.id} feature={feature} divided={index > 0} />
          ))
        ) : (
          <SettingsCardRow
            label="Nothing in development right now"
            detail="A feature that's still being built shows here, with a switch to turn it on."
          />
        )}
      </div>
    </section>
  );
}
