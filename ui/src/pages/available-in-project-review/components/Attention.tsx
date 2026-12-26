import { DangerCircle, DangerTriangle } from '@mynaui/icons-react';

// How each state looks, as the Skills page's MCP servers tab marks it (see SkillsPageTabs).
const LOOKS = {
  failed: { Icon: DangerCircle, tone: 'text-destructive' },
  'needs-sign-in': { Icon: DangerTriangle, tone: 'text-warning' },
};

// Says that an MCP server needs a look (state), in words, such as "1 needs sign-in", after
// the indicator the Skills page's MCP servers tab has for it: a red circle for one that
// failed to connect, or an orange triangle for one that waits for you to sign in. In 12px
// medium, 4px after its 12px icon.
interface AttentionProps {
  state: keyof typeof LOOKS;
  words: string;
}

export function Attention({ state, words }: AttentionProps) {
  const { Icon, tone } = LOOKS[state];

  return (
    <span className={`inline-flex shrink-0 items-center gap-1 text-small font-medium ${tone}`}>
      <Icon size={12} aria-hidden="true" className="shrink-0" />
      {words}
    </span>
  );
}
