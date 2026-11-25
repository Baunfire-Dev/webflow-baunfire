const HERO = 'section.secondary-hero';

export const isUnderHero = (section) => Boolean(section.previousElementSibling?.matches(HERO));

export const fadeUnderHero = (section, selector) => {
    const el = section.querySelector(selector);
    if (!el || !isUnderHero(section)) return;

    el.removeAttribute('data-reveal-group');
    el.dataset.reveal = 'fade';
};

export const introUnderHero = (section, selector, count = 1) => {
    if (!isUnderHero(section)) return;

    [...section.querySelectorAll(selector)].slice(0, count).forEach(el => {
        el.dataset.start = '100';
    });
};
