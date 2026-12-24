import type { ComponentType } from 'react';
import type { MynaIconsProps } from '@mynaui/icons-react';

// What one way of running means, for your sessions or for what Claude can reach, as the
// demos show it: its icon (Icon), the sentence that says it (meaning), and the same cut
// down to a tag's few words (tag).
export interface Trait {
  Icon: ComponentType<MynaIconsProps>;
  meaning: string;
  tag: string;
}
