const HERO = 'section.secondary-hero';

export const isUnderHero = (section) => Boolean(section.previousElementSibling?.matches(HERO));

export const fadeUnderHero = (section, selector) => {
    const el = section.querySelector(selector);
    if (!el || !isUnderHero(section)) return;

    el.removeAttribute('data-reveal-group');
    el.dataset.reveal = 'fade';
};
