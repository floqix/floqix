import type { ModelPick } from './ModelPick.ts';

// What a chat's message goes with, as picked under the text box: the permission mode (one
// of PermissionModes.ALL's texts, in src/components/claude-input/lib/permission-mode/), and
// the model and effort level (pick).
export interface MessagePicks {
  permissionMode: string;
  pick: ModelPick;
}
