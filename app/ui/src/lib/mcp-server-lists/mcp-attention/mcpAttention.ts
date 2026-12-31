import type { DangerCircle } from '@mynaui/icons-react';

// How much a server of yours needs a look, for the indicator on the Skills page's MCP
// servers tab (see SkillsPageTabs): one failed to connect (FailedAttention), or one waits
// for you to sign in (SignInAttention). Each has the indicator's icon (Icon) and its
// colour (tone), so the colour is never the only sign, and what it means, which screen
// readers hear after the tab's name (meaning).
export abstract class McpAttention {
  abstract readonly Icon: typeof DangerCircle;
  abstract readonly tone: string;
  abstract readonly meaning: string;
}
