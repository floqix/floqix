// A permission mode a message can be sent in, as the text box's picker offers it (see
// PermissionModePicker), each a class of its own that extends this one, and PermissionModes
// the list of them all. Its text is its name as claude's --permission-mode flag takes it, and
// as the app sends and saves it; claudeName is its name as claude says it works in it once it
// runs, which is the same but for Manual's.
export abstract class PermissionMode {
  abstract readonly text: string;

  get claudeName() {
    return this.text;
  }
}
