const FALLBACK = 4000;

export const introAt = (tl, offset) => Math.max(0, tl.labels.afterHeading - offset);

export const onIntro = (self, { add, show }) => {
    const timer = setTimeout(show, FALLBACK);

    const handle = ({ detail }) => {
        if (detail.container && !detail.container.contains(self)) return;

        clearTimeout(timer);
        add(detail.tl);
    };

    document.addEventListener('baunfire:intro', handle);

    return () => {
        clearTimeout(timer);
        document.removeEventListener('baunfire:intro', handle);
    };
};
