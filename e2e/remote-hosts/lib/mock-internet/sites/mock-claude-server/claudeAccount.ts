import { createHash, randomBytes } from 'node:crypto';
import type { SignInRequest } from './interfaces/SignInRequest.ts';
import type { Tokens } from './interfaces/Tokens.ts';

// The account that Claude signs in to on the mock Claude server, and its sign-ins, by OAuth
// with PKCE (RFC 7636), as Anthropic's has them: the authorization codes that its page has
// given out and nobody has used yet, and the tokens that claude has got for others.
export class ClaudeAccount {
  static readonly EMAIL = 'test@example.com';
  static readonly ID = '11111111-1111-4111-8111-111111111111';
  static readonly ORGANIZATION = { uuid: '22222222-2222-4222-8222-222222222222', name: 'Test organization' };

  private readonly codes = new Map<string, SignInRequest>();
  private readonly signIns: Tokens[] = [];

  // An authorization code for the sign-in that request asks for, which works once.
  newCode(request: SignInRequest) {
    const code = randomBytes(16).toString('hex');
    this.codes.set(code, request);
    return code;
  }

  // Has the codes that nobody has used yet expire, as each does after a while.
  expireCodes() {
    this.codes.clear();
  }

  // Tokens for code, or undefined when there's no such code, or whoever asks isn't who asked
  // for it: they must know the verifier that its challenge was made from.
  signIn(code: string, verifier: string, redirectUri: string) {
    const request = this.codes.get(code);
    this.codes.delete(code);
    const challenge = createHash('sha256').update(verifier).digest('base64url');
    return request?.challenge === challenge && request.redirectUri === redirectUri ? this.newTokens() : undefined;
  }

  // New tokens in place of those that refresh, a refresh token, came with, or undefined when
  // their sign-in has ended.
  refresh(refresh: string) {
    const at = this.signIns.findIndex((tokens) => tokens.refresh === refresh);
    if (at === -1) return undefined;
    this.signIns.splice(at, 1);
    return this.newTokens();
  }

  // Whether authorization, a request's header, has the access token of a sign-in.
  accepts(authorization: string | undefined) {
    return this.signIns.some((tokens) => authorization === `Bearer ${tokens.access}`);
  }

  // Ends every sign-in there is, as signing out of every device in the account's settings
  // does, which claude finds out only once it asks for something.
  endSignIns() {
    this.signIns.length = 0;
  }

  private newTokens() {
    const tokens = { access: `sk-ant-oat01-test-${randomBytes(8).toString('hex')}`, refresh: `sk-ant-ort01-test-${randomBytes(8).toString('hex')}` };
    this.signIns.push(tokens);
    return tokens;
  }
}
