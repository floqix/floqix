// What index.json, in an image that docker save saved, says is in it (see ImageRegistry), as
// the OCI's image layout specification has it: the image's manifest, by the digest that names
// its file, and what kind it is.
export interface ImageIndex {
  manifests: { mediaType: string; digest: string }[];
}
