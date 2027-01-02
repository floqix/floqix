// A page of the documentation, a section of one, or a section of the guide on GitHub, as the search
// looks through it.
export interface SearchEntry {
  // The page's title, or the section's.
  title: string;
  // Where it is: what a page is listed under, such as Hosts, or the page or guide a section is in.
  place: string;
  // Its URL, which is relative to the documentation's home page for all that's in the documentation.
  url: string;
  // What it says.
  text: string;
}
