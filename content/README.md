# Gallery captions

Run `npm run gallery:edit` and open http://127.0.0.1:5191.
Use **Add photographs** to select multiple JPG, PNG, WebP or AVIF files
(up to 30 MB each). Pillow corrects orientation, fits within 1920 × 1920,
and writes quality-85 WebP without embedded metadata. Original uploads stay
in the ignored local `work/gallery-originals/` folder; back them up separately.
Only the WebP enters the public gallery. Content hashes detect repeat uploads.
Requires `python3` with Pillow, already installed on this machine.
Write an English sentence for each photo. Save explicitly, or switch to another
photo to save first. Failed saves retain your text and prevent navigation.
An empty caption leaves the photo without a caption. Nothing is invented from
filenames. Captions are stored in `content/gallery.json`, keyed by original
filename. Keep that filename when replacing a photograph.

Saving is local only. **Publish to website** saves the current caption,
builds and checks the site, commits gallery changes, pushes GitHub main, and
starts the existing Aliyun updater. It reports success only after the deployed
revision and public gallery HTML match. The existing SSH deploy key and GitHub
authentication must be available. Unrelated local/staged changes block publication
so they can be reviewed separately. A failed push can be retried; a successful
push followed by delayed deployment is reported separately from success.

Review with `npm run dev` (the homepage lightbox), or run
`npm run build && npm run check:seo` and `npm run preview` for the complete
static `/gallery/` page. Commit/publish the reviewed captions through the
normal deployment process. The editor is a separate loopback-only process;
it and its write endpoint are not included in the deployed website.

Published captions are identical in the lightbox, the static gallery's
figcaptions, ImageObject structured data, and the Gallery part of llms.txt.
The gallery is linked from the homepage and included in the sitemap.
Only captioned photos contribute recollection text; blank captions produce
no invented descriptions, dates, identities, roles or achievements.
