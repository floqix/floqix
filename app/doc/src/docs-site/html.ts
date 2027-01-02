// Text as it's written in HTML, in an element or in an attribute's double quotes.
export class Html {
  static escape(text: string) {
    return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  }

  // HTML without its tags, as someone reads it, with a dot between the cells of a table.
  static text(html: string) {
    return html
      .replace(/<br>|<\/(?:dt|th|td)>/g, ' · ')
      .replace(/<\/?(?:b|strong|em|code|a|kbd|small|span)\b[^>]*>/g, '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/^[ ·]+|[ ·]+$/g, '')
      .replaceAll('&lt;', '<')
      .replaceAll('&gt;', '>')
      .replaceAll('&quot;', '"')
      .replaceAll('&#39;', "'")
      .replaceAll('&amp;', '&');
  }
}
