import { defineBlock } from '../app/baunfire.js';
import { createCardCarousel } from '../helpers/card-carousel.js';

const QUERY = '(min-width: 768px)';
const CARDS = '.loc-item';
const JUMP = { duration: 0.8, ease: 'signature' };
const PAGED = '(min-width: 992px)';
const MINUTE = 60000;

const zoneName = (timeZone, locale, date) => new Intl.DateTimeFormat(locale, { timeZone, timeZoneName: 'short' })
    .formatToParts(date)
    .find(part => part.type === 'timeZoneName')?.value ?? '';

const zoneLabel = (timeZone, date) => {
    const name = zoneName(timeZone, 'en-US', date);
    return /^GMT[+-]/.test(name) ? zoneName(timeZone, 'en-GB', date) : name;
};

const formatTime = (timeZone, label, date) => {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', minute: '2-digit', hour12: true }).formatToParts(date);
    const get = type => parts.find(part => part.type === type)?.value ?? '';
    const iso = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(date);

    return {
        time: `${get('hour')}:${get('minute')}${get('dayPeriod').toUpperCase()}`,
        zone: label || zoneLabel(timeZone, date),
        iso,
    };
};

export default defineBlock('section.locations', (els) => {
    const cleanups = [];

    const script = () => {
        els.forEach(self => {
            handleClocks(self);
            handleSlider(self);
        });
    };

    const handleClocks = (self) => {
        const clocks = [...self.querySelectorAll('time[data-timezone]')]
            .map(el => ({ el, time: el.querySelector('.loc-time-value'), label: el.querySelector('.loc-time-zone'), zone: el.dataset.timezone?.trim(), name: el.dataset.zoneLabel?.trim() }))
            .filter(clock => clock.time && clock.zone);
        if (!clocks.length) return;

        let timer = null;

        const update = () => {
            const now = new Date();

            clocks.forEach(clock => {
                try {
                    const { time, zone, iso } = formatTime(clock.zone, clock.name, now);
                    clock.time.textContent = time;
                    if (clock.label) clock.label.textContent = zone;
                    clock.el.setAttribute('datetime', iso);
                } catch {
                    clock.el.removeAttribute('datetime');
                }
            });
        };

        const schedule = () => {
            clearTimeout(timer);
            timer = setTimeout(() => {
                update();
                schedule();
            }, MINUTE - (Date.now() % MINUTE) + 50);
        };

        const onVisibility = () => {
            if (document.hidden) return clearTimeout(timer);
            update();
            schedule();
        };

        update();
        schedule();
        document.addEventListener('visibilitychange', onVisibility);

        cleanups.push(() => {
            clearTimeout(timer);
            document.removeEventListener('visibilitychange', onVisibility);
        });
    };

    const handleSlider = (self) => {
        const media = window.matchMedia(QUERY);
        let cleanup = null;

        const update = () => {
            cleanup?.();
            cleanup = media.matches ? createCardCarousel(self, { cards: CARDS, jump: JUMP, paged: PAGED, swipe: 'jump' }) : null;
        };

        update();
        media.addEventListener('change', update);

        cleanups.push(() => {
            media.removeEventListener('change', update);
            cleanup?.();
        });
    };

    script();

    return () => cleanups.forEach(cleanup => cleanup());
});
