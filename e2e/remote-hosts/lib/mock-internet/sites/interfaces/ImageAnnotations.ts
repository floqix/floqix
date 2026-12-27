// What an image's manifest in index.json says of the image beyond its kind and digest (see
// ImageIndex), by the OCI's name for each, such as its tag's.
export interface ImageAnnotations {
  [name: string]: string;
}
