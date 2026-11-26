import baunfire from '../app/baunfire.js';

export const Theme = {
    theme: null,
    bg: null,
    nav: null,
    surface: null,

    init() {
        this.header = document.querySelector('header.g-header');
        this.targets = [document.body, ...(this.header ? [this.header] : [])];
        this.apply({ dataset: { themeSection: this.header?.dataset.themeNav } });
    },

    mount() {
        if (!('themeReady' in document.body.dataset)) {
            requestAnimationFrame(() => requestAnimationFrame(() => {
                document.body.dataset.themeReady = '';
            }));
        }

        const sections = [...document.querySelectorAll('[data-theme-section]')];
        const surfaces = [...document.querySelectorAll('[data-theme-surface]')];
        const navLine = () => (this.header?.querySelector('.g-header-inner')?.offsetHeight || this.header?.offsetHeight || 0) / 2;
        const isShown = (el) => el.getClientRects().length > 0;
        const isAt = (el, line) => {
            const r = el.getBoundingClientRect();
            return isShown(el) && r.top <= line && r.bottom >= line;
        };

        const triggers = sections.map((section) => ({ section }));
        let current = null;
        const use = (section) => {
            current = section;
            this.apply(section);
        };

        triggers.forEach((entry) => {
            entry.st = ScrollTrigger.create({
                trigger: entry.section,
                start: 'top center',
                end: 'bottom center',
                onToggle: (self) => {
                    if (self.isActive) {
                        if (isShown(entry.section)) use(entry.section);
                        return;
                    }
                    if (current !== entry.section) return;
                    const active = triggers.filter(({ section, st }) => st?.isActive && isShown(section)).pop();
                    if (active) use(active.section);
                },
            });
        });

        surfaces.forEach((surface) => {
            ScrollTrigger.create({
                trigger: surface,
                start: () => `top ${navLine()}`,
                end: () => `bottom ${navLine()}`,
                onToggle: (self) => {
                    if (self.isActive) this.surface = surface;
                    else if (this.surface === surface) this.surface = null;
                    this.syncNav();
                },
            });
        });

        this.surface = surfaces.find((surface) => isAt(surface, navLine())) || null;
        if (sections.length) use(sections.find((section) => isAt(section, window.innerHeight / 2)) || sections[0]);
        this.syncNav();
    },

    preview(container) {
        this.surface = null;
        this.apply(container.querySelector('[data-theme-section]'));
    },

    apply(section) {
        if (!section) return;

        const { themeSection, bgSection } = section.dataset;

        if (themeSection && themeSection !== this.theme) {
            this.theme = themeSection;
            document.body.dataset.themeNav = themeSection;
        }

        if (bgSection && bgSection !== this.bg) {
            this.bg = bgSection;
            this.targets.forEach((el) => { el.dataset.bgNav = bgSection; });
        }

        this.syncNav();
    },

    syncNav() {
        const theme = this.surface?.dataset.themeSurface || this.theme;
        if (!this.header || !theme || theme === this.nav) return;

        this.nav = theme;
        this.header.dataset.themeNav = theme;
    },
};

baunfire.Theme = Theme;

export default Theme;
