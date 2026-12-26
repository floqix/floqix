// Runs in the main process (see the top of main.ts): the room a message has for the
// images it carries inside it, in bytes, which each image that goes inside takes its size
// out of (see Attachments.messageContent in attachments.main.ts). It needs nothing of
// Electron's, so the test beside it can load it.
export class ImageRoom {
  // How many bytes of room are left.
  private left: number;

  constructor(bytes: number) {
    this.left = bytes;
  }

  // Takes room for an image of size bytes, when that much is left, and says whether it
  // did. One that doesn't fit takes none, so a smaller one after it still can.
  take(size: number) {
    if (size > this.left) return false;
    this.left -= size;
    return true;
  }
}
