import type { SearchEntry } from './search-index/SearchEntry.ts';
import { SearchIndex } from './search-index/searchIndex.ts';

// The search field in the header, with what it finds in a list under it. It follows the combobox
// pattern (https://www.w3.org/WAI/ARIA/apg/patterns/combobox/): the arrow keys select a result while
// the focus stays in the field, Enter opens it, and Escape closes the list. Ctrl+K, or Cmd+K on a Mac,
// goes to the field from anywhere on the page.
export class SearchBox {
  private static readonly NOTHING = 'No page has all of these words. Try fewer, or other ones.';
  private static readonly FAILED = 'Couldn’t load the search. Check your connection, then reload the page.';

  private readonly element: HTMLElement;
  private readonly input: HTMLInputElement;
  private readonly panel = document.createElement('div');
  private readonly list = document.createElement('ul');
  private readonly message = document.createElement('p');
  // Where the index is, which the results' URLs are relative to.
  private readonly url: URL;
  // Loaded once someone goes to the field, as most who open a page don't search.
  private index?: Promise<SearchIndex>;

  constructor(element: HTMLElement) {
    this.element = element;
    this.input = element.querySelector('input') ?? document.createElement('input');
    this.url = new URL(element.dataset.index ?? '', location.href);
    this.draw();
    this.input.addEventListener('focus', this.load);
    this.input.addEventListener('input', this.search);
    this.input.addEventListener('keydown', this.handleKey);
    this.list.addEventListener('click', this.close);
    element.addEventListener('focusout', this.handleFocusOut);
    document.addEventListener('keydown', this.handleShortcut);
  }

  private draw() {
    this.panel.className = 'search-results';
    this.panel.hidden = true;
    this.list.id = 'search-results';
    this.list.role = 'listbox';
    this.list.ariaLabel = 'Results';
    this.message.role = 'status';
    this.panel.append(this.list, this.message);
    this.element.append(this.panel);
    this.input.role = 'combobox';
    this.input.setAttribute('aria-controls', this.list.id);
    this.input.setAttribute('aria-autocomplete', 'list');
    this.input.ariaExpanded = 'false';
    if (/Mac|iPhone|iPad/.test(navigator.platform)) this.element.querySelector('kbd')?.replaceChildren('⌘K');
  }

  private readonly load = () => {
    this.index ??= SearchIndex.load(this.url);
    return this.index;
  };

  private readonly search = async () => {
    const typed = this.input.value;
    if (!typed.trim()) return this.close();
    try {
      const index = await this.load();
      // Someone may have typed on while it loaded, which is searched for by itself.
      if (typed === this.input.value) this.show(index.find(typed), SearchBox.NOTHING);
    } catch {
      delete this.index;
      this.show([], SearchBox.FAILED);
    }
  };

  private show(entries: SearchEntry[], otherwise: string) {
    this.list.replaceChildren(...entries.map((entry, position) => this.option(entry, position)));
    this.message.textContent = entries.length > 0 ? '' : otherwise;
    this.panel.hidden = false;
    this.input.ariaExpanded = 'true';
    this.select(0);
  }

  private option({ title, place, url }: SearchEntry, position: number) {
    const option = document.createElement('li');
    option.id = `search-result-${position}`;
    option.role = 'option';
    const link = document.createElement('a');
    link.href = new URL(url, this.url).href;
    link.tabIndex = -1;
    const name = document.createElement('b');
    name.textContent = title;
    const where = document.createElement('span');
    where.textContent = place;
    link.append(name, where);
    option.append(link);
    return option;
  }

  private selected() {
    return this.list.querySelector('[aria-selected=true]');
  }

  // Selects the result in a position, counted on from the last to the first and back.
  private select(position: number) {
    const options = [...this.list.children];
    const selected = options.at(position % Math.max(options.length, 1));
    for (const option of options) option.ariaSelected = String(option === selected);
    this.input.setAttribute('aria-activedescendant', selected?.id ?? '');
    selected?.scrollIntoView({ block: 'nearest' });
  }

  private readonly close = () => {
    this.panel.hidden = true;
    this.input.ariaExpanded = 'false';
    this.input.setAttribute('aria-activedescendant', '');
  };

  private readonly handleKey = (event: KeyboardEvent) => {
    if (this.panel.hidden) return;
    const position = [...this.list.children].findIndex((option) => option === this.selected());
    if (event.key === 'ArrowDown') this.select(position + 1);
    else if (event.key === 'ArrowUp') this.select(position - 1);
    else if (event.key === 'Enter') this.selected()?.querySelector('a')?.click();
    else if (event.key === 'Escape') this.close();
    else return;
    event.preventDefault();
  };

  private readonly handleFocusOut = (event: FocusEvent) => {
    if (!(event.relatedTarget instanceof Node && this.element.contains(event.relatedTarget))) this.close();
  };

  private readonly handleShortcut = (event: KeyboardEvent) => {
    if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return;
    event.preventDefault();
    this.input.focus();
    this.input.select();
  };
}
