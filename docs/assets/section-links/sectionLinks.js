export class SectionLinks {
    static READ_AT = 0.3;
    links;
    constructor(element) {
        this.links = [...element.querySelectorAll('a')];
        addEventListener('scroll', this.mark, { passive: true });
        addEventListener('resize', this.mark);
        this.mark();
    }
    mark = () => {
        const reading = this.reading();
        for (const link of this.links) {
            if (link === reading)
                link.setAttribute('aria-current', 'true');
            else
                link.removeAttribute('aria-current');
        }
    };
    reading() {
        const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
        if (atEnd)
            return this.links.at(-1);
        return this.links.findLast(SectionLinks.isRead) ?? this.links[0];
    }
    static isRead(link) {
        const heading = document.getElementById(decodeURIComponent(link.hash.slice(1)));
        return heading !== null && heading.getBoundingClientRect().top <= innerHeight * SectionLinks.READ_AT;
    }
}
