export const releaseVideo = (video) => {
    if (!video) return;
    video.pause();
    if (!video.getAttribute('src')) return;
    video.removeAttribute('src');
    video.load();
};
