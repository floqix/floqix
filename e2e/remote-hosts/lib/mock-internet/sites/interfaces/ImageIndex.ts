import type { ImageAnnotations } from './ImageAnnotations.ts';

// What index.json, in the images that docker save saved, says is in them (see ImageRegistry),
// as the OCI's image layout specification has it: each image's manifest, by the digest that
// names its file, what kind it is, and its annotations, the image's tag among them.
export interface ImageIndex {
  manifests: { mediaType: string; digest: string; annotations: ImageAnnotations }[];
}
