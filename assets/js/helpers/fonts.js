export const fontsReady = (max = 1000) => Promise.race([
    document.fonts?.ready ?? Promise.resolve(),
    new Promise((resolve) => setTimeout(resolve, max)),
]);
