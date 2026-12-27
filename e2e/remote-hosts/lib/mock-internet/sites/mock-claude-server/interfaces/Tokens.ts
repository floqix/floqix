// What claude has of a sign-in (see ClaudeAccount): the token it asks for things with, and
// the one it gets another with once that expires.
export interface Tokens {
  access: string;
  refresh: string;
}
