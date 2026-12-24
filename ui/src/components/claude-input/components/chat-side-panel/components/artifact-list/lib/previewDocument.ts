// A page a preview shows, made ready for its frame (see PreviewFrame): with a content
// security policy put first, which lets the page load what it takes from the web, such
// as a script or a font from a CDN, but nothing from the local machine or from the app,
// as a path in it to a file beside it would otherwise lead into the app's own files, and
// lets no form send what it holds anywhere.
export class PreviewDocument {
  // What the page may load, and from where: scripts, styles, pictures, fonts, sound and
  // video, and other pages in frames, from the web or written into the page, and what it
  // asks the web for, from the web; and nothing else.
  private static readonly POLICY = [
    "default-src 'none'",
    "script-src 'unsafe-inline' 'unsafe-eval' https: data: blob:",
    "style-src 'unsafe-inline' https: data:",
    'img-src https: data: blob:',
    'font-src https: data:',
    'media-src https: data: blob:',
    'connect-src https: wss:',
    'frame-src https: data: blob:',
    "form-action 'none'",
  ].join('; ');

  // The policy, as a page's head holds one.
  private static readonly POLICY_TAG = `<meta http-equiv="Content-Security-Policy" content="${PreviewDocument.POLICY}">`;

  // A doctype at the start of a page, after anything that may come before it: a byte
  // order mark, spaces and comments.
  private static readonly DOCTYPE = /^﻿?(?:\s|<!--[\s\S]*?-->)*<!doctype[^>]*>/i;

  // html, a page, with the policy first: just after its doctype, when it has one, so the
  // page keeps the standards mode the doctype asks for, and before anything else in it.
  static withPolicy(html: string) {
    const doctype = PreviewDocument.DOCTYPE.exec(html)?.[0] ?? '';
    return `${doctype}${PreviewDocument.POLICY_TAG}${html.slice(doctype.length)}`;
  }
}
