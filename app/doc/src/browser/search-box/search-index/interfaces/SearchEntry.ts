// A page of the documentation, or a section of one, as the search looks through it.
export interface SearchEntry {
  // The page's title, or the section's.
  title: string;
  // Where it is: what a page is listed under, such as Hosts, or the page that a section is on.
  place: string;
  // Its URL, relative to the documentation's home page.
  url: string;
  // What it says.
  text: string;
}
