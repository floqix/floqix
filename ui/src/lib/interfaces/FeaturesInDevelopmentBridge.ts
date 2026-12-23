// What the page needs to know of the features still being built (see
// featuresInDevelopment.main.ts).
export interface FeaturesInDevelopmentBridge {
  // Whether this copy shows them, in Settings' In development tab: a copy whose page
  // comes from the dev server does, and any copy started with --in-development.
  shown(): Promise<boolean>;
}
