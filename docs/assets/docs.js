import { CopyButton } from './copy-button/copyButton.js';
import { SearchBox } from './search-box/searchBox.js';
import { SectionLinks } from './section-links/sectionLinks.js';
import { ThemeSwitch } from './theme-switch/themeSwitch.js';
new ThemeSwitch([...document.querySelectorAll('.theme')]);
for (const element of document.querySelectorAll('.search'))
    new SearchBox(element);
for (const element of document.querySelectorAll('.sections'))
    new SectionLinks(element);
for (const button of document.querySelectorAll('.copy'))
    new CopyButton(button);
