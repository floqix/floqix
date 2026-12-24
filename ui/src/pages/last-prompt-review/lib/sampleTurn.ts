import type { ToolStep } from '@/lib/bridge';
import type { SampleProgress } from './interfaces/SampleProgress';
import { SampleSteps } from './sampleSteps';

// The message waiting in each demo's text box, and how Claude works on it once it's sent:
// the steps it takes, each at its moment, then its answer. They're long enough that the
// message scrolls out of view by itself while Claude works.
export class SampleTurn {
  static readonly PROMPT = "Let people cancel an export that's under way.";

  // When the answer comes, in ms from the send.
  static readonly ANSWERED_AFTER = 9_000;

  static readonly REPLY = `You can stop an export now. While one runs, there's a **Cancel** button beside the bar, and Escape does the same.

- It stops at the end of the chunk it's on, at most a twentieth of a second later.
- No file is saved, not even the part that was written.
- The dialog goes back to how it was, so you can change the filter and export again.

Closing the dialog still lets the export finish, as before. The new test cancels after the first chunk and checks that nothing was saved.`;

  static readonly PROGRESS: SampleProgress[] = [
    ...SampleTurn.taking(700, 500, SampleSteps.read('cancel-read', 'src/export/ExportDialog.tsx')),
    ...SampleTurn.taking(1_300, 400, SampleSteps.search('cancel-find', 'exportCsv(')),
    {
      after: 1_900,
      step: {
        id: 'cancel-plan',
        type: 'text',
        text: "The loop already pauses between chunks, so that's where it can stop. I'll hand it an `AbortSignal` and check that there.",
      },
    },
    ...SampleTurn.taking(
      2_600,
      700,
      SampleSteps.edit(
        'cancel-loop',
        'src/export/csv.ts',
        `-export async function exportCsv(rows: Row[], columns: Column[], onProgress: (share: number) => void) {
+export async function exportCsv(rows: Row[], columns: Column[], onProgress: (share: number) => void, signal: AbortSignal) {
   const lines = [columns.map((column) => quote(column.title)).join(',')];
   for (const [index, row] of rows.entries()) {
     if (row.kind !== 'totals') lines.push(toLine(row, columns));
     if (index % CHUNK === CHUNK - 1) {
       onProgress((index + 1) / rows.length);
       await nextFrame();
+      signal.throwIfAborted();
     }
   }`,
      ),
    ),
    ...SampleTurn.taking(
      3_900,
      800,
      SampleSteps.edit(
        'cancel-button',
        'src/export/ExportDialog.tsx',
        `+  const cancel = useRef<AbortController | null>(null);
+
+  function handleCancel() {
+    cancel.current?.abort();
+    setWritten(null);
+  }
+
   return (
     <Dialog title="Export the list" onClose={onClose}>
       {written === null ? (
@@
       ) : (
-        <ProgressBar share={written} label={\`\${Math.round(written * 100)}% written\`} />
+        <Row>
+          <ProgressBar share={written} label={\`\${Math.round(written * 100)}% written\`} />
+          <Button onClick={handleCancel}>Cancel</Button>
+        </Row>
       )}`,
      ),
    ),
    ...SampleTurn.taking(
      5_300,
      700,
      SampleSteps.edit(
        'cancel-test',
        'src/export/csv.test.ts',
        `+test('a cancelled export saves nothing', async () => {
+  const cancel = new AbortController();
+
+  const exporting = exportCsv(books(6_000), [TITLE], () => cancel.abort(), cancel.signal);
+
+  await assert.rejects(exporting, { name: 'AbortError' });
+});`,
      ),
    ),
    ...SampleTurn.taking(6_500, 1_600, SampleSteps.run('cancel-tests', "Run the export's tests", 'npm test -- src/export', '35 passed')),
  ];

  // A step that starts so long after the send (after) and takes so long (took).
  private static taking(after: number, took: number, step: ToolStep): SampleProgress[] {
    return [
      { after, step: SampleSteps.underWay(step) },
      { after: after + took, step },
    ];
  }
}
