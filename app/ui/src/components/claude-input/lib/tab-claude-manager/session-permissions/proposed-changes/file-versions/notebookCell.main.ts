// Runs in the main process (see the top of main.ts): the cell of a Jupyter notebook that Claude's
// NotebookEdit is about.
import type { TextVersions } from '../TextVersions.main.ts';
import type { ToolInput } from '../../../../../../../lib/interfaces/ToolInput.ts';

// The fields of a notebook's cell that are read here, each checked before use.
type Cell = { id?: unknown; source?: unknown };

export class NotebookCell {
  // The cell's source in the notebook now, whose file holds text, and as the call would leave it
  // (input): replaced, taken out, or put in as a new cell (edit_mode), which has none now. Undefined
  // when the file isn't a notebook, or has no such cell.
  static versions(input: ToolInput, text: string): TextVersions | undefined {
    const cells = NotebookCell.cellsOf(text);
    if (!cells) return undefined;
    const source = typeof input.new_source === 'string' ? input.new_source.replaceAll('\r\n', '\n') : '';
    if (input.edit_mode === 'insert') return { before: '', after: source };
    const cell = cells.find((each, index) => each.id === input.cell_id || `cell-${index}` === input.cell_id);
    return cell && { before: NotebookCell.sourceOf(cell), after: input.edit_mode === 'delete' ? '' : source };
  }

  // The cells of the notebook whose file holds text, or undefined when it isn't one.
  private static cellsOf(text: string): Cell[] | undefined {
    try {
      // From a file, so checked to be what it should be.
      const { cells } = JSON.parse(text) as { cells?: unknown };
      return Array.isArray(cells) && cells.every((cell) => typeof cell === 'object' && cell !== null) ? cells : undefined;
    } catch {
      return undefined;
    }
  }

  // A cell's source, which a notebook keeps as a text, or as a list of its lines.
  private static sourceOf({ source }: Cell) {
    return Array.isArray(source) ? source.join('') : typeof source === 'string' ? source : '';
  }
}
