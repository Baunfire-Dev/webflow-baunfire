const smallestSource = (img) => img.srcset
    .split(',')
    .map(entry => entry.trim().split(/\s+/))
    .filter(([url, width]) => url && width?.endsWith('w'))
    .sort((a, b) => parseFloat(a[1]) - parseFloat(b[1]))[0]?.[0];

export const reserveRatio = (images) => {
    let settle;

    const probes = [...images].map(img => {
        if (img.complete && img.naturalWidth) return null;

        const src = img.srcset && smallestSource(img);
        if (!src) return null;

        const probe = new Image();
        probe.onload = () => {
            img.style.aspectRatio = `${probe.naturalWidth} / ${probe.naturalHeight}`;
            settle?.kill();
            settle = gsap.delayedCall(0.1, () => ScrollTrigger.refresh());
        };
        probe.src = src;
        return probe;
    });

    return () => {
        settle?.kill();
        probes.forEach(probe => { if (probe) probe.onload = null; });
    };
};
