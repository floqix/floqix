import { SearchIndex } from './search-index/searchIndex.js';
export class SearchBox {
    static FAILED = 'Couldn’t load the search. Check your connection, then reload the page.';
    element;
    input;
    panel = document.createElement('div');
    list = document.createElement('ul');
    message = document.createElement('p');
    url;
    index;
    constructor(element) {
        this.element = element;
        this.input = element.querySelector('input') ?? document.createElement('input');
        this.url = new URL(element.dataset.index ?? '', location.href);
        this.draw();
        this.input.addEventListener('focus', this.load);
        this.input.addEventListener('input', this.search);
        this.input.addEventListener('click', this.search);
        this.input.addEventListener('keydown', this.handleKey);
        this.list.addEventListener('click', this.close);
        element.addEventListener('focusout', this.handleFocusOut);
        document.addEventListener('keydown', this.handleShortcut);
    }
    draw() {
        this.panel.className = 'search-results';
        this.panel.hidden = true;
        this.panel.tabIndex = -1;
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
        if (/Mac|iPhone|iPad/.test(navigator.platform))
            this.element.querySelector('kbd')?.replaceChildren('⌘K');
    }
    load = () => {
        this.index ??= SearchIndex.load(this.url);
        return this.index;
    };
    search = async () => {
        const typed = this.input.value;
        if (!typed.trim())
            return this.close();
        try {
            const index = await this.load();
            if (typed === this.input.value)
                this.show(index.find(typed), this.nothingFound());
        }
        catch {
            delete this.index;
            this.show([], document.createTextNode(SearchBox.FAILED));
        }
    };
    nothingFound() {
        const guide = document.createElement('a');
        guide.href = this.element.dataset.guide ?? '';
        guide.textContent = 'guide on GitHub';
        const message = document.createDocumentFragment();
        message.append('Nothing found here or in the ', guide, '. Try other words.');
        return message;
    }
    show(results, otherwise) {
        if (document.activeElement !== this.input)
            return;
        this.list.replaceChildren(...results.map((result, position) => this.option(result, position)));
        this.message.replaceChildren(...(results.length > 0 ? [] : [otherwise]));
        this.panel.hidden = false;
        this.input.ariaExpanded = 'true';
        this.select(0);
    }
    option({ title, place, url, excerpt }, position) {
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
        const line = document.createElement('span');
        line.className = 'excerpt';
        line.append(...excerpt.map(({ text, isMatch }) => (isMatch ? SearchBox.marked(text) : text)));
        link.append(name, where, line);
        option.append(link);
        return option;
    }
    static marked(text) {
        const mark = document.createElement('mark');
        mark.textContent = text;
        return mark;
    }
    selected() {
        return this.list.querySelector('[aria-selected=true]');
    }
    select(position) {
        const options = [...this.list.children];
        const selected = options.at(position % Math.max(options.length, 1));
        for (const option of options)
            option.ariaSelected = String(option === selected);
        this.input.setAttribute('aria-activedescendant', selected?.id ?? '');
        selected?.scrollIntoView({ block: 'nearest' });
    }
    close = () => {
        this.panel.hidden = true;
        this.input.ariaExpanded = 'false';
        this.input.setAttribute('aria-activedescendant', '');
    };
    handleKey = (event) => {
        if (event.isComposing)
            return;
        if (this.panel.hidden) {
            if (event.key === 'ArrowDown')
                void this.search();
            return;
        }
        const position = [...this.list.children].findIndex((option) => option === this.selected());
        if (event.key === 'ArrowDown')
            this.select(position + 1);
        else if (event.key === 'ArrowUp')
            this.select(position - 1);
        else if (event.key === 'Enter')
            this.selected()?.querySelector('a')?.click();
        else if (event.key === 'Escape')
            this.close();
        else
            return;
        event.preventDefault();
    };
    handleFocusOut = ({ relatedTarget }) => {
        const stays = relatedTarget instanceof Node && this.element.contains(relatedTarget);
        if (document.hasFocus() && !stays)
            this.close();
    };
    handleShortcut = (event) => {
        if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k')
            return;
        event.preventDefault();
        this.input.focus();
        this.input.select();
        void this.search();
    };
}
