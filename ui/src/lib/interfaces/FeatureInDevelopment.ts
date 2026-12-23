// A feature merged before it's finished, which stays off until a developer turns it on in
// Settings' In development tab (see FeaturesInDevelopment): its id, which the code that
// draws it asks about, its name, and what it does, in a line (what).
export interface FeatureInDevelopment {
  id: string;
  name: string;
  what: string;
}
