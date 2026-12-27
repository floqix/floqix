// What claude asks of the page it signs in on (see ClaudeAccount), in the page's URL: the
// hash of a secret that only it knows, and where the page is to redirect the browser.
export interface SignInRequest {
  challenge: string;
  redirectUri: string;
}
