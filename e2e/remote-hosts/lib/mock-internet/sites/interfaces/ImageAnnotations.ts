// An image's annotations in the index.json that docker save writes (see ImageIndex), each
// by its name, as the OCI's image layout specification has them, the image's tag among them.
export interface ImageAnnotations {
  [name: string]: string;
}
