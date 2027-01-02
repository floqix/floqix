import { AttachedFiles } from '@/components/claude-input/components/text-box/components/attached-files/AttachedFiles';
import { SendButton } from '@/components/claude-input/components/text-box/components/SendButton';
import type { DemoSession } from '@/pages/image-viewer-review/lib/demoSession';

// The text box of a demo's chat, drawn as the app's is (see TextBox) but for its pickers, with an
// image attached to the message you're writing. You can type in it, but there's no one to send it
// to, so its button stays disabled.
interface DemoTextBoxProps {
  session: DemoSession;
}

export function DemoTextBox({ session }: DemoTextBoxProps) {
  const files = session.attachedImages().map(({ name, url }) => ({ id: name, name, size: 1, path: name, preview: url }));

  return (
    <div className="rounded-2xl border bg-card">
      {files.length > 0 && <AttachedFiles files={files} onOpenImage={session.openImage} onRemove={session.removeAttached} />}
      <textarea
        ref={session.promptRef}
        aria-label="Prompt"
        placeholder="Message Claude"
        rows={1}
        className="mx-3 mt-3 block max-h-[calc(10lh+16px)] w-[calc(100%-24px)] resize-none bg-transparent px-4 py-2 text-prompt text-foreground outline-none field-sizing-content [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin] placeholder:text-muted-foreground"
      />
      <div className="flex justify-end px-3 pb-3">
        <SendButton disabled onStop={() => {}} />
      </div>
    </div>
  );
}
