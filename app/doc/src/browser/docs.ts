// What the documentation's pages run in a browser: the search, the theme's switch, the buttons that
// copy commands, and the links to the page and the section someone is reading. A page reads the same
// without it, and the stylesheet hides what needs it.
import { CopyButton } from './copy-button/copyButton.ts';
import { PageList } from './page-list/pageList.ts';
import { SearchBox } from './search-box/searchBox.ts';
import { SectionLinks } from './section-links/sectionLinks.ts';
import { ThemeSwitch } from './theme-switch/themeSwitch.ts';

new ThemeSwitch([...document.querySelectorAll<HTMLButtonElement>('.theme')]);
for (const element of document.querySelectorAll<HTMLElement>('.search')) new SearchBox(element);
for (const element of document.querySelectorAll<HTMLElement>('.pages')) new PageList(element);
for (const element of document.querySelectorAll<HTMLElement>('.sections')) new SectionLinks(element);
for (const button of document.querySelectorAll<HTMLButtonElement>('.copy')) new CopyButton(button);
