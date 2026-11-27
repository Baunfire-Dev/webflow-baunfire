import { defineBlock } from '../app/baunfire.js';
import { loadFinsweetList, revealLoaded } from '../helpers/load-more.js';

export default defineBlock('section.work-listing', (els, baunfire) => {
    const ctx = baunfire.ctx;
    const cleanups = [];

    const script = () => {
        const lists = [...els].map(self => handleLoadMore(self)).filter(Boolean);
        if (lists.length) cleanups.push(loadFinsweetList());
    };

    const handleLoadMore = (self) => {
        const list = self.querySelector('.wl-list[fs-list-load="more"]');
        const more = self.querySelector('.wl-more');
        const pagination = self.querySelector('.wl-pagination');
        if (!list || !more || !pagination) return null;

        const nextLink = () => pagination.querySelector('.w-pagination-next');
        const hasNext = () => {
            const next = nextLink();
            return Boolean(next) && next.style.display !== 'none' && !next.hidden;
        };

        const sync = () => more.toggleAttribute('data-more', hasNext());

        const onClick = (e) => {
            e.preventDefault();
            nextLink()?.click();
        };

        more.querySelectorAll('a').forEach(link => link.setAttribute('data-barba-prevent', 'self'));
        more.addEventListener('click', onClick);

        const watch = new MutationObserver(sync);
        watch.observe(pagination, { subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'class', 'hidden', 'href'] });
        sync();

        cleanups.push(revealLoaded(list, ctx, (item) => {
            baunfire.Global?.handleImageSizes(item);
            const media = baunfire.Media;
            const videos = media ? [...item.querySelectorAll(media.selector)] : [];
            if (videos.length) cleanups.push(media.mount(videos));
        }));

        cleanups.push(() => {
            more.removeEventListener('click', onClick);
            watch.disconnect();
        });

        return list;
    };

    script();

    return () => cleanups.forEach(cleanup => cleanup?.());
});
