// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: whether Claude is signed in on a stand-in host (see PretendHostServer), which
// stays as it is from one connection of the app's to the next, as a host's does.
export class PretendAccount {
  // The account Claude signs in with there.
  static readonly EMAIL = 'you@example.com';

  private signedIn = false;

  isSignedIn() {
    return this.signedIn;
  }

  signIn() {
    this.signedIn = true;
  }
}
