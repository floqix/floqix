// An image inside a message, as claude takes it on its stdin: its type and its bytes in
// base64.
export interface ImageBlock {
  type: 'image';
  source: { type: 'base64'; media_type: string; data: string };
}
