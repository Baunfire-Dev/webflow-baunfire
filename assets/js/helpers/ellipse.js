export const ellipseDraw = (start) => ({
    from: `${start}% ${start}%`,
    to: `${start + 30}% ${start + 130}%`,
});

export const drawOnView = (section, path, { start, duration, ease, at, loop }, ctx) => {
    const draw = ellipseDraw(start);

    if (window.__reduceMotion?.matches || (!loop && section.getBoundingClientRect().bottom <= 0)) {
        gsap.set(path, { drawSVG: draw.to });
        return () => {};
    }

    gsap.set(path, { drawSVG: draw.from });

    let tl = null;

    const handleLoop = () => {
        const { grow, shrink, spin, min, max, ease: curve } = loop;
        const move = CustomEase.create('ellipse-loop', curve.join(','));
        const travel = (max - min) * 100;
        const cycle = grow + shrink;

        const render = (time) => {
            const count = Math.floor(time / cycle);
            const at = time - count * cycle;
            let tail = start + spin * time + count * travel;
            let length;

            if (at < grow) {
                length = min * 100 + travel * move(at / grow);
            } else {
                const done = travel * move((at - grow) / shrink);
                tail += done;
                length = max * 100 - done;
            }

            length = Math.min(98, Math.max(0.5, length));
            tail = ((tail % 100) + 100) % 100;
            gsap.set(path, { drawSVG: `${tail}% ${tail + length}%` });
        };

        tl = gsap.to({}, {
            duration: cycle,
            ease: 'none',
            repeat: -1,
            onUpdate() {
                render(this.totalTime());
            },
        });
        return tl;
    };

    const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        ctx.add(() => (loop ? handleLoop() : gsap.to(path, { drawSVG: draw.to, duration, ease })));
        if (loop) visibility.observe(section);
    }, { rootMargin: `0px 0px -${100 - at}% 0px` });

    const visibility = new IntersectionObserver(([entry]) => {
        if (!tl) return;
        if (entry.isIntersecting) tl.resume();
        else tl.pause();
    });

    observer.observe(section);

    return () => {
        observer.disconnect();
        visibility.disconnect();
    };
};
