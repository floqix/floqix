// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: Claude's sign-in on a mock host, which the mock host server there (MockHostServer)
// and the mock claude of a chat there (MockClaudeCli) share. It stays as it is from one connection
// of the app's to the next, as a host's does.
export class MockClaudeAccount {
  // The account Claude signs in with there.
  static readonly EMAIL = 'you@example.com';

  private signedIn = false;
  private rejected = false;

  // One that Claude is signed in to.
  static signedIn() {
    const account = new MockClaudeAccount();
    account.signIn();
    return account;
  }

  // Whether claude there has a sign-in, as it says when it's asked, whatever Anthropic makes
  // of it.
  isSignedIn() {
    return this.signedIn;
  }

  signIn() {
    this.signedIn = true;
    this.rejected = false;
  }

  signOut() {
    this.signedIn = false;
  }

  // Anthropic rejects the sign-in from now on, which claude there finds out only as it uses
  // it.
  reject() {
    this.rejected = true;
  }

  // claude there uses the sign-in. Returns whether Anthropic accepts it: one it rejects,
  // claude removes.
  use() {
    if (this.rejected) this.signOut();
    return this.signedIn;
  }
}
