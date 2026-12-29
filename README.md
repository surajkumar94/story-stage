# StoryStage

StoryStage pairs text with eight original painted settings, four illustrated demo portraits and animated SVG characters. Reading, importing and choosing custom illustrations do not require a model or an account.

## Open immediately

Open StoryStage.html in a modern browser for the self-contained edition. It bundles the artwork, scripts, styles and PDF reader. Local file storage varies by browser. Use the server edition for reliable local persistence, background parsing, sync and the optional image server. Build the portable edition again with `node build.mjs` after any source or artwork changes.

## Open on a phone over trusted Wi-Fi

On your Mac, connect to the same private Wi-Fi as the phone and run `node server.mjs --phone` from this folder. Open the printed URL on the phone. Keep the Mac awake and press Ctrl+C to stop. This serves the static reader to devices on the network without authentication. It never serves private progress, model calls, or the books from the Mac browser. Import a book on your phone. The local HTTP link does not support PWA installation or service worker caching. Browser storage is tied to each address and port.

## Illustration studio

Choose Reading tools → Illustrations to switch between Painted and Animated. In Illustration studio select a character or setting and choose a JPG, WebP or PNG under 12 MB. Images are resized and saved per book. Restore original removes the override. Imported characters without a matching painted portrait use the animated renderer.

For optional local generation on the Mac, run a compatible Stable Diffusion WebUI with its txt2img API at http://127.0.0.1:7860. Set STAGE_ART=1 and a private STAGE_TOKEN of at least 24 characters in the Node server environment. Start `node server.mjs`, open the localhost reader, and enter the same token and an original illustration description in the studio. Only the description and portrait/scene choice go to the image endpoint. The project contains no diffusion weights, and generation speed depends on the model and hardware. The portable and Wi-Fi editions omit remote controls.

## Run

From the project folder, use Node 22 or newer.

```sh
node server.mjs
```

Open http://127.0.0.1:8090. For static hosting, serve the public assets listed in server.mjs, with JavaScript MIME types for .js and .mjs. Opening index.html directly limits workers, PDF loading and caching.

## Phone and offline use

Use an HTTPS site on your phone. The local server listens on the computer’s loopback interface only. On Android, use the browser's Install app or Add to Home screen option. On iOS, use Share → Add to Home Screen. Wait for the first online load to cache the app before going offline. Bump the version in sw.js when publishing changed assets. Close old tabs to let a waiting service worker activate.

- Import TXT, text-based PDF or unencrypted EPUB, or paste a passage. EPUB supports UTF-8 XML and XHTML in stored or deflated ZIP entries, with a 64 MiB expanded XML limit. No OCR, DRM, ZIP64 or fixed-layout reproduction.
- Select a title to reopen a saved book. IndexedDB keeps parsed books on this browser. Local storage holds positions, marks and preferences. Clearing site data removes the library. Keep original files separately.
- Tap a sentence, scroll, or use the arrow keys. Each page holds up to 60 sentences. Continue reading advances to the next page. Auto-Read uses sentence length. Cinema keeps navigation visible.
- Reading tools includes text-only mode, warm paper, bookmarks, the last three sentences, speech synthesis and optional filtered wind. Narration depends on device voices, which may use network services. Opening tools pauses Auto-Read. Tap Stop voice to stop narration.
- Scene rules and deterministic portraits run locally. Interpret passage optionally asks the browser LanguageModel API to select a scene, mood and speaker from existing options for this visit. Browser support and model downloads vary. For new image files, use Illustration studio.
- Text analysis runs in a worker. The entire source and parsed story still need to fit in memory. Character extraction is English-oriented and heuristic.

## Optional private sync

Use one private server per reader. Set STAGE_TOKEN to a long random secret (at least 24 characters) in the server environment before starting Node. Keep it out of source control. The default server disables sync. For remote use, run behind an HTTPS reverse proxy on a trusted host with persistent storage. Do not share the token or expose this as a multi-user service.

Open the same book on each device, then choose Reading tools → Sync progress and enter the token. For imports, keep the title and extracted text identical. Sync manually after reading, and before continuing on another device. The newer device timestamp wins for the entire position and bookmark list. Keep device clocks aligned. Concurrent changes are not merged. Sync sends a book identifier, index, bookmark indices and timestamp. The server stores records in ~/.storystage. Removing a local copy leaves its server record intact.

## Checks

Run `node build.mjs && node --test test.mjs`. The suite uses a DOM test double and in-process server requests. For release, check narrow portrait and landscape screens, rotation, long titles, font sizes, text-only and Cinema layouts, keyboard navigation, EPUB reading order, PDF imports, speech, and offline reload on real devices.

PDF.js 5.6.205 is bundled in vendor under the Apache 2.0 license. See vendor/PDF-LICENSE.
