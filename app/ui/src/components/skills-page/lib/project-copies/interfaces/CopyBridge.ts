import type { SkillsBridge } from '../../../../../lib/bridge.ts';

// What CheckedCopies asks of the main process, which is window.skills in the app (see
// SkillsBridge): how the copies in a project are, to copy one there again, and to say each
// time Floqix has copied to a project by itself.
export interface CopyBridge {
  checkCopies: SkillsBridge['checkCopies'];
  resyncCopy: SkillsBridge['resyncCopy'];
  onCopied: SkillsBridge['onCopied'];
}
