# Blog images

Downloads every image in the Blogs collection (Thumbnail, Header Image, OG Image), resizes it and writes it to `tmp-blog-images/` at the repo root.

- Header Image: max 2160 x 1080, WebP
- Thumbnail: max 1000 x 1250, WebP
- OG Image: 1200 x 630 crop, JPEG

Run:

```
cd tools/blog-images
npm install
npm start
```

Then push. Claude points the CMS items at `https://webflow-baunfire.pages.dev/tmp-blog-images/...` (Webflow copies the files into the site's assets). After that, delete `tmp-blog-images/` and this folder's `downloads/`, and push again.
