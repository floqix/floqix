// The chat the small window shows: what you asked, Claude's reply, and the text box under
// them, all still, as the app draws them: your message in the quiet grey bubble, the
// reply in the reply's 14px text, and the text box with its hint in grey.
export function MiniChat() {
  return (
    <>
      <div className="mx-auto flex min-h-0 w-full max-w-[520px] flex-1 flex-col gap-4 overflow-hidden px-6 pt-8">
        <p className="max-w-[80%] self-end rounded-2xl bg-secondary px-3.5 py-2 text-reply">
          Make the parser read fractions, such as 1/2 and ½.
        </p>
        <p className="text-reply">
          The parser now reads fractions. recipes/pancakes.txt loads without crashing, and at --serves 8 the CLI
          prints 3 cup flour. All 16 tests pass.
        </p>
      </div>
      <div className="mx-auto w-full max-w-[540px] px-4 pb-3">
        <div className="rounded-[18px] border border-border bg-card px-4 pt-3 pb-9 text-prompt text-passive">
          Message the agent
        </div>
      </div>
    </>
  );
}
