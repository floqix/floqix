import { WordSpacing } from './wordSpacing';

// Inserts the words you dictated into the text box (see Dictation), at its cursor, or in
// place of the text you've selected.
export class WordInsertion {
  // Puts words in textarea as if you had typed them, so Ctrl+Z takes them back, and scrolls
  // it to its cursor after them, which it does as it takes the focus, but not for text a
  // script puts in. Only a box that has the focus can be typed in: in one that doesn't, they
  // go in all the same, but Ctrl+Z doesn't know of them.
  static insert(textarea: HTMLTextAreaElement, words: string) {
    const { value, selectionStart, selectionEnd } = textarea;
    const text = WordSpacing.fit(value.slice(0, selectionStart), words, value.slice(selectionEnd));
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
