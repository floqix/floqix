// What Claude is doing in a tab now, which isn't saved, as it's over once the app closes
// (see Tab): working while Claude works on a message you sent, and asking while Claude
// waits on you to allow or deny something before it goes on (see PermissionRequest).
export interface TabActivity {
  working?: boolean;
  asking?: boolean;
}
