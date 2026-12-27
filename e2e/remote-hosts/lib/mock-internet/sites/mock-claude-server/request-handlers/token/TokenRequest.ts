// What claude sends to get its tokens (see TokenRequestHandler): an authorization code, with
// what the sign-in it's for began with, or a refresh token.
export interface TokenRequest {
  code?: string;
  code_verifier?: string;
  redirect_uri?: string;
  refresh_token?: string;
}
