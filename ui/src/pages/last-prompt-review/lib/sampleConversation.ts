import type { ChatMessage, Step } from '@/lib/bridge';
import { SampleSteps } from './sampleSteps';

// The conversation the demos show: six messages about a list's CSV export, in an app that
// doesn't exist, with replies long enough to scroll each message out of view, but for one
// short one.
export class SampleConversation {
  private static readonly MINUTE_MS = 60_000;

  private static readonly DROPPED_ROW = `The export counts the rows before the filter runs, and then stops one short of that count.

\`exportCsv\` takes \`rows.length - 1\` as its last index, which was right while every list ended in a totals row:

\`\`\`ts
const last = rows.length - 1; // skips the totals row
for (let i = 0; i < last; i++) lines.push(toLine(rows[i], columns));
\`\`\`

The filter takes that totals row out, so the last real row is dropped in its place. Without a filter the totals row is still there, which is why nobody noticed.

There are two ways to fix it:

1. Skip the totals row by its kind, wherever it is. It's a small change in \`csv.ts\`.
2. Stop putting the totals row in the list at all, and draw it in the table's footer. It's cleaner, but it changes the print view too.

I'd do the first now, and the second when the print view gets its redesign.`;

  private static readonly FIXED = `Fixed. The export now skips the totals row by its kind, so it doesn't matter whether the filter has taken it out.

The new test exports a filtered list of two books and checks that both are in the file. It fails on the old code, with the second book missing, and passes now. The other 31 export tests still pass.`;

  private static readonly DIALOG = `All three are in, and the PDF export is as it was:

- **File name:** it's now \`catalogue-2026-12-23.csv\`, with today's date in your own time zone.
- **Accents:** you were right about the BOM. Without it, Excel reads the file as Windows-1252, so *Brontë* came out as *BrontÃ«*. The file now starts with one, and Numbers and Google Sheets ignore it.
- **Button:** it says "Export 214 rows", or however many the filter leaves. With none left, it's greyed out.

While I was in there, I noticed that \`exportRows\` in the dialog exports only what the filter leaves, so its name says more than it does. Shall I rename it to \`exportFilteredRows\`?`;

  private static readonly RENAMED = 'Renamed, in the dialog, the toolbar and the two tests that call it.';

  private static readonly TIMED = `About two seconds, and the page is frozen for all of it. I timed it on lists made up from your own test data:

| Rows | Time | Page frozen |
| --- | --- | --- |
| 5,000 | 0.2 s | 0.2 s |
| 50,000 | 2.1 s | 2.1 s |
| 200,000 | 9.4 s | 9.4 s |

Nearly all of it goes on building the lines, in one loop that never lets go of the page. Saving the file takes 40 ms, even for the longest list.

It's the freeze that people will mind, more than the two seconds. Writing the lines in chunks, with a pause between them for the page to draw, would get rid of it and take only a little longer in all.`;

  private static readonly CHUNKED = `The export now writes 2,000 rows at a time and lets the page draw in between, so nothing freezes, and the dialog shows how far it is.

**What you'll see**

- Up to 2,000 rows, nothing changes: the file is there before a bar could show.
- Over that, a bar takes the button's place, with "38% written" under it.
- If you close the dialog, the export goes on, and the file arrives as usual.

**How long it takes now**

| Rows | Before | Now | Longest freeze |
| --- | --- | --- | --- |
| 5,000 | 0.2 s | 0.2 s | none you'd see |
| 50,000 | 2.1 s | 2.4 s | 0.04 s |
| 200,000 | 9.4 s | 10.6 s | 0.05 s |

Each pause costs about 10 ms, so it's a little slower in all. Bigger chunks would make up for that, but the bar would jump. The size is \`CHUNK\`, at the top of \`csv.ts\`.

There's no way to stop an export yet. With 200,000 rows, that's ten seconds of waiting for a file you may not want any more.`;

  // The conversation, its times counted back from now, drawn in place as one the app
  // reopens is (restored).
  static messages(): ChatMessage[] {
    const turns: { ago: number; prompt: string; workedMs: number; steps: Step[]; reply: string }[] = [
      {
        ago: 52,
        prompt: 'The CSV export drops the last row when the list is filtered. Can you find out why?',
        workedMs: 21_000,
        steps: [
          SampleSteps.search('find-export', 'exportCsv'),
          SampleSteps.read('read-csv', 'src/export/csv.ts'),
          SampleSteps.read('read-filter', 'src/list/filter.ts'),
        ],
        reply: SampleConversation.DROPPED_ROW,
      },
      {
        ago: 47,
        prompt: 'Go with the first, and add a test that fails without the fix.',
        workedMs: 48_000,
        steps: [
          SampleSteps.edit(
            'fix-row',
            'src/export/csv.ts',
            ` export function exportCsv(rows: Row[], columns: Column[]) {
   const lines = [columns.map((column) => quote(column.title)).join(',')];
-  const last = rows.length - 1; // skips the totals row
-  for (let i = 0; i < last; i++) lines.push(toLine(rows[i], columns));
+  for (const row of rows) {
+    if (row.kind !== 'totals') lines.push(toLine(row, columns));
+  }
   return lines.join('\\r\\n');
 }`,
          ),
          SampleSteps.edit(
            'test-row',
            'src/export/csv.test.ts',
            `+test('a filtered list keeps its last row', () => {
+  const rows = [book('Emma'), book('Persuasion')];
+
+  const csv = exportCsv(rows, [TITLE]);
+
+  assert.equal(csv, 'Title\\r\\nEmma\\r\\nPersuasion');
+});`,
          ),
          SampleSteps.run('run-tests', "Run the export's tests", 'npm test -- src/export', '32 passed'),
        ],
        reply: SampleConversation.FIXED,
      },
      {
        ago: 38,
        prompt: `Before this ships, go through the export dialog too:
- the file name should have today's date in it
- Excel shows our accents as garbage, so it probably needs a BOM
- the button should say how many rows you'll get
Leave the PDF export alone, it's being rewritten.`,
        workedMs: 92_000,
        steps: [
          SampleSteps.read('read-dialog', 'src/export/ExportDialog.tsx'),
          SampleSteps.read('read-dates', 'src/lib/dates.ts'),
          SampleSteps.edit(
            'edit-dialog',
            'src/export/ExportDialog.tsx',
            ` export function ExportDialog({ rows, onClose }: ExportDialogProps) {
-  const name = 'catalogue.csv';
+  const name = \`catalogue-\${localDate(new Date())}.csv\`;
+  const count = rows.filter((row) => row.kind !== 'totals').length;
   return (
     <Dialog title="Export the list" onClose={onClose}>
-      <Button onClick={exportRows}>Export</Button>
+      <Button onClick={exportRows} disabled={count === 0}>
+        Export {count} rows
+      </Button>
     </Dialog>
   );`,
          ),
          SampleSteps.edit(
            'edit-bom',
            'src/export/csv.ts',
            `-  return lines.join('\\r\\n');
+  return \`\\uFEFF\${lines.join('\\r\\n')}\`; // Excel needs the mark to read UTF-8`,
          ),
        ],
        reply: SampleConversation.DIALOG,
      },
      {
        ago: 33,
        prompt: 'Yes, rename it.',
        workedMs: 14_000,
        steps: [
          SampleSteps.search('find-rename', 'exportRows'),
          SampleSteps.run('run-rename', 'Rename exportRows in four files', 'git grep -l exportRows | xargs sed -i s/exportRows/exportFilteredRows/', ''),
        ],
        reply: SampleConversation.RENAMED,
      },
      {
        ago: 29,
        prompt: 'How long does it take with 50,000 rows?',
        workedMs: 39_000,
        steps: [
          SampleSteps.read('read-fixtures', 'test/fixtures/books.ts'),
          SampleSteps.run('time-export', 'Time the export at three sizes', 'node scripts/time-export.ts', '5000 0.2s\n50000 2.1s\n200000 9.4s'),
        ],
        reply: SampleConversation.TIMED,
      },
      {
        ago: 16,
        prompt: 'Write it in chunks then, and show how far it is in the dialog.',
        workedMs: 128_000,
        steps: [
          SampleSteps.edit(
            'edit-chunks',
            'src/export/csv.ts',
            `-export function exportCsv(rows: Row[], columns: Column[]) {
+export async function exportCsv(rows: Row[], columns: Column[], onProgress: (share: number) => void) {
   const lines = [columns.map((column) => quote(column.title)).join(',')];
-  for (const row of rows) {
+  for (const [index, row] of rows.entries()) {
     if (row.kind !== 'totals') lines.push(toLine(row, columns));
+    if (index % CHUNK === CHUNK - 1) {
+      onProgress((index + 1) / rows.length);
+      await nextFrame();
+    }
   }`,
          ),
          SampleSteps.edit(
            'edit-bar',
            'src/export/ExportDialog.tsx',
            `+  const [written, setWritten] = useState<number | null>(null);
   return (
     <Dialog title="Export the list" onClose={onClose}>
-      <Button onClick={exportFilteredRows} disabled={count === 0}>
-        Export {count} rows
-      </Button>
+      {written === null ? (
+        <Button onClick={exportFilteredRows} disabled={count === 0}>
+          Export {count} rows
+        </Button>
+      ) : (
+        <ProgressBar share={written} label={\`\${Math.round(written * 100)}% written\`} />
+      )}
     </Dialog>`,
          ),
          SampleSteps.run('run-chunks', "Run the export's tests", 'npm test -- src/export', '34 passed'),
        ],
        reply: SampleConversation.CHUNKED,
      },
    ];
    const now = Date.now();
    return turns.flatMap(({ ago, prompt, workedMs, steps, reply }, index): ChatMessage[] => {
      const at = now - ago * SampleConversation.MINUTE_MS;
      return [
        { role: 'user', text: prompt, at, restored: true },
        { role: 'claude', text: reply, at: at + workedMs, workedMs, answerId: `sample-${index}`, steps, restored: true },
      ];
    });
  }
}
