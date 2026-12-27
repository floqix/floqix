// The URL an image is shown from (see ImagePreview), left out while it's being read and when
// there's nothing to show it from, and whether there's nothing to (missing), as for an image
// from a chat of an earlier run of the app, which isn't kept.
export interface ImageUrl {
  url?: string;
  missing: boolean;
}
