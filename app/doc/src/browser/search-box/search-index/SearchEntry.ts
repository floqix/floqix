// A page of the documentation, or a section of one, as the search finds it.
export interface SearchEntry {
  // The page's title, or the section's.
  title: string;
  // Where it is: the group a page is in, such as How-to guides, or the page a section is on.
  place: string;
  // Its URL, relative to the documentation's home page.
  url: string;
  // What it says.
  text: string;
}
