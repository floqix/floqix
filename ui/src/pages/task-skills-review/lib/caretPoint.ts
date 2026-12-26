// Where a character of a text box's text is drawn (index), in pixels from the box's top
// left corner, for a menu to open at the cursor: a hidden copy of the box, styled as it
// is, holds the text up to there and a marker, whose place is the character's.
export class CaretPoint {
  private static readonly COPIED = ['boxSizing', 'width', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'borderTopWidth', 'borderLeftWidth', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'tabSize'] as const;

  static of(box: HTMLTextAreaElement, index: number) {
    const style = getComputedStyle(box);
    const copy = document.createElement('div');
    for (const name of CaretPoint.COPIED) copy.style[name] = style[name];
    Object.assign(copy.style, { position: 'absolute', visibility: 'hidden', top: '0', left: '0', whiteSpace: 'pre-wrap', overflowWrap: 'break-word' });
    copy.textContent = box.value.slice(0, index);
    const marker = document.createElement('span');
    marker.textContent = '\u200b';
    copy.append(marker);
    document.body.append(copy);
    const point = { left: marker.offsetLeft, top: marker.offsetTop - box.scrollTop, height: marker.offsetHeight };
    copy.remove();
    return point;
  }
}
