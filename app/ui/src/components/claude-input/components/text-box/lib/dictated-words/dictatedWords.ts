import { WordSpacing } from './wordSpacing';

// The words you dictated (see Dictation), which go in the text box at its cursor, or in place of
// the text you've selected.
export class DictatedWords {
  private readonly words: string;

  constructor(words: string) {
    this.words = words;
  }

  // Puts them in textarea as if you had typed them, so Ctrl+Z takes them back, and scrolls
  // it to its cursor after them, which it does as it takes the focus, but not for text a
  // script puts in. Only a box that has the focus can be typed in: in one that doesn't, they
  // go in all the same, but Ctrl+Z doesn't know of them.
  insertInto(textarea: HTMLTextAreaElement) {
    const { value, selectionStart, selectionEnd } = textarea;
    const text = WordSpacing.fit(value.slice(0, selectionStart), this.words, value.slice(selectionEnd));
    if (document.activeElement === textarea) {
      document.execCommand('insertText', false, text);
      textarea.blur();
      textarea.focus();
    } else {
      textarea.setRangeText(text, selectionStart, selectionEnd, 'end');
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }
}
