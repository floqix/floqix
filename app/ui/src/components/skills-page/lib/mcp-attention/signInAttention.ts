import { DangerTriangle } from '@mynaui/icons-react';
import { McpAttention } from './mcpAttention';

// A server of yours waits for you to sign in: an orange triangle.
export class SignInAttention extends McpAttention {
  readonly Icon = DangerTriangle;
  readonly tone = 'text-warning';
  readonly meaning = 'a server needs you to sign in';
}
