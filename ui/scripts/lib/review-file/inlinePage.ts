// An HTML page with its script and its styles written into it, so it needs no file beside
// it, for the page of a design review (see ReviewFile).
export class InlinePage {
  // What would end a script's element early, or have the browser read on past its end, in
  // what a string in the script holds. HTML's standard says to write its < as \x3C.
  private static readonly ENDS_SCRIPT = /<(?=!--|\/?script)/gi;

  // What would end a style's element early, in what a string in the styles holds.
  private static readonly ENDS_STYLE = /<\/(?=style)/gi;

  // The page that draws the review named review: with styles, its CSS, and script, an ES
  // module, which finds the review's name on the element it draws the page in (see
  // src/renderer.tsx).
  static html(review: string, script: string, styles: string) {
    return [
      '<!doctype html>',
      '<html>',
      '<head>',
      '<meta charset="utf-8">',
      '<title>Design review</title>',
      `<style>${InlinePage.styleText(styles)}</style>`,
      '</head>',
      '<body>',
      `<div id="root" data-review="${review}"></div>`,
      `<script type="module">${InlinePage.scriptText(script)}</script>`,
      '</body>',
      '</html>',
      '',
    ].join('\n');
  }

  // script, as a script element can hold it.
  private static scriptText(script: string) {
    return script.replace(InlinePage.ENDS_SCRIPT, '\\x3C');
  }

  // styles, as a style element can hold them.
  private static styleText(styles: string) {
    return styles.replace(InlinePage.ENDS_STYLE, '<\\/');
  }
}
