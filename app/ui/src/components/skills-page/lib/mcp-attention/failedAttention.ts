import { DangerCircle } from '@mynaui/icons-react';
import { McpAttention } from './mcpAttention';

// A server of yours failed to connect: a red circle.
export class FailedAttention extends McpAttention {
  readonly Icon = DangerCircle;
  readonly tone = 'text-destructive';
  readonly meaning = 'a server failed to connect';
}
