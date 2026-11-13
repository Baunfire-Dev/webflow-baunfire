import { mkdir, readFile, writeFile, stat } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, '..', '..', 'tmp-blog-images');
const CACHE = join(ROOT, 'downloads');
const PARALLEL = 4;

const SIZES = {
    'header-image': { width: 2160, height: 1080, fit: 'inside', format: 'webp', quality: 80 },
    thumbnail: { width: 1000, height: 1250, fit: 'inside', format: 'webp', quality: 80 },
    'og-image': { width: 1200, height: 630, fit: 'cover', format: 'jpeg', quality: 82 },
};

const downloads = new Map();

const download = (url) => {
    if (!downloads.has(url)) downloads.set(url, fetchFile(url));
    return downloads.get(url);
};

const fetchFile = async (url, tries = 3) => {
    const file = join(CACHE, url.split('/').pop().split('?')[0]);
    if (await stat(file).catch(() => null)) return file;
    for (let i = 1; i <= tries; i++) {
        try {
            const res = await fetch(url);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            await writeFile(file, Buffer.from(await res.arrayBuffer()));
            return file;
        } catch (error) {
            if (i === tries) throw error;
            await new Promise((resolve) => setTimeout(resolve, 1000 * i));
        }
    }
};

const resize = async (job) => {
    const size = SIZES[job.field];
    const source = await download(job.url);
    const before = (await stat(source)).size;
    const name = `${job.slug}-${job.field}.${size.format === 'jpeg' ? 'jpg' : size.format}`.slice(-95);
    const target = join(OUT, name);

    const image = sharp(source, { failOn: 'none' }).rotate().resize({
        width: size.width,
        height: size.height,
        fit: size.fit,
        withoutEnlargement: size.fit === 'inside',
    });
    const info = await (size.format === 'jpeg' ? image.jpeg({ quality: size.quality, mozjpeg: true }) : image.webp({ quality: size.quality })).toFile(target);

    return { ...job, file: name, width: info.width, height: info.height, before, after: info.size };
};

const run = async () => {
    const { collectionId, jobs } = JSON.parse(await readFile(join(ROOT, 'manifest.json'), 'utf8'));
    await mkdir(OUT, { recursive: true });
    await mkdir(CACHE, { recursive: true });

    const results = [];
    const failed = [];
    let next = 0;

    const worker = async () => {
        while (next < jobs.length) {
            const job = jobs[next++];
            try {
                const result = await resize(job);
                results.push(result);
                console.log(`${results.length + failed.length}/${jobs.length} ${result.file} ${Math.round(result.before / 1024)}KB -> ${Math.round(result.after / 1024)}KB`);
            } catch (error) {
                failed.push({ ...job, error: error.message });
                console.log(`FAILED ${job.slug} ${job.field}: ${error.message}`);
            }
        }
    };

    await Promise.all(Array.from({ length: PARALLEL }, worker));

    const before = results.reduce((sum, r) => sum + r.before, 0);
    const after = results.reduce((sum, r) => sum + r.after, 0);
    await writeFile(join(OUT, 'results.json'), JSON.stringify({ collectionId, results, failed }, null, 2));

    console.log(`\nDone: ${results.length} images, ${failed.length} failed.`);
    console.log(`Total ${Math.round(before / 1048576)}MB -> ${Math.round(after / 1048576)}MB`);
    console.log(`Output: ${OUT}`);
};

run();
