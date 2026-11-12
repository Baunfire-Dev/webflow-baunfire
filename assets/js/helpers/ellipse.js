export const ellipseDraw = (start) => ({
    from: `${start}% ${start}%`,
    to: `${start + 30}% ${start + 130}%`,
});

export const drawOnView = (section, path, { start, duration, ease, at }, ctx) => {
    const draw = ellipseDraw(start);

    if (window.__reduceMotion?.matches || section.getBoundingClientRect().bottom <= 0) {
        gsap.set(path, { drawSVG: draw.to });
        return () => {};
    }

    gsap.set(path, { drawSVG: draw.from });

    const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        ctx.add(() => gsap.to(path, { drawSVG: draw.to, duration, ease }));
    }, { rootMargin: `0px 0px -${100 - at}% 0px` });

    observer.observe(section);
    return () => observer.disconnect();
};
