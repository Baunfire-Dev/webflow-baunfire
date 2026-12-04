import baunfire from '../app/baunfire.js';

const TARGET = '[data-cursor-text]';

export const Cursor = {
    init() {
        const cursor = document.querySelector('[data-cursor]');
        const label = cursor?.querySelector('[data-cursor-text-target]');
        if (!cursor || !label) return;

        const media = window.matchMedia('(hover: hover) and (pointer: fine)');
        const state = { x: 0, y: 0, known: false, target: null, text: '', variant: '', width: 0, mode: '', fadeUntil: 0, queued: false, hasTargets: false };

        const xTo = gsap.quickTo(cursor, 'x', { duration: 0.6, ease: 'power3.out' });
        const yTo = gsap.quickTo(cursor, 'y', { duration: 0.6, ease: 'power3.out' });

        const setMode = (mode) => {
            if (mode === state.mode) return;
            state.mode = mode;
            cursor.dataset.cursor = mode;
        };

        const follow = (snap) => {
            if (snap || window.__reduceMotion?.matches) {
                xTo(state.x, state.x);
                yTo(state.y, state.y);
                return;
            }
            xTo(state.x);
            yTo(state.y);
        };

        const show = (target) => {
            const text = target.dataset.cursorText;
            const variant = target.dataset.cursorVariant || '';
            if (text !== state.text || variant !== state.variant) {
                // A new variant jumps the bubble, label and icon straight to its hidden
                // state (data-cursor-reset turns their transitions off for this frame), so
                // the show animation starts from there, e.g. on the first hover after load.
                const swap = variant !== state.variant;
                if (swap) cursor.dataset.cursorReset = '';
                state.text = text;
                state.variant = variant;
                label.textContent = text;
                if (variant) cursor.dataset.cursorVariant = variant;
                else delete cursor.dataset.cursorVariant;
                cursor.style.setProperty('--g-cursor-text-width', `${label.offsetWidth}px`);
                state.width = cursor.offsetWidth;
                if (swap) delete cursor.dataset.cursorReset;
            }

            const snap = !state.target && performance.now() > state.fadeUntil;
            state.target = target;
            follow(snap);
            setMode(state.x + state.width / 2 > window.innerWidth ? 'active-edge' : 'active');
        };

        const hide = () => {
            if (!state.target) return;
            state.target = null;
            state.fadeUntil = performance.now() + 400;
            setMode('');
        };

        const check = () => {
            state.queued = false;
            const target = document.elementFromPoint(state.x, state.y)?.closest(TARGET);
            if (target) show(target);
            else hide();
        };

        const queue = () => {
            if (state.queued || !state.known || !state.hasTargets || !media.matches) return;
            state.queued = true;
            requestAnimationFrame(check);
        };

        const track = (e) => {
            if (e.pointerType !== 'mouse' || !media.matches) return false;
            state.x = e.clientX;
            state.y = e.clientY;
            state.known = true;
            return true;
        };

        document.addEventListener('pointermove', (e) => {
            if (!track(e)) return;
            if (state.target) show(state.target);
            else if (performance.now() < state.fadeUntil) follow();
        }, { passive: true });

        document.addEventListener('pointerover', (e) => {
            if (!track(e)) return;
            const target = e.target.closest?.(TARGET);
            if (target) show(target);
            else hide();
        }, { passive: true });

        document.addEventListener('pointerout', (e) => {
            if (!e.relatedTarget) hide();
        }, { passive: true });

        document.addEventListener('click', (e) => {
            if (e.target.closest?.('a[href]')) hide();
            else queue();
        }, { passive: true });

        baunfire.lenis?.on('scroll', queue);
        window.addEventListener('resize', () => {
            if (state.text) state.width = cursor.offsetWidth;
        }, { passive: true });
        media.addEventListener('change', () => { if (!media.matches) hide(); });

        this.refresh = () => {
            state.hasTargets = Boolean(document.querySelector(TARGET));
            hide();
            queue();
        };
    },

    mount() {
        this.refresh?.();
    },
};

baunfire.Cursor = Cursor;

export default Cursor;
