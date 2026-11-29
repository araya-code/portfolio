# Arjun Singh Mehra, portfolio

Plain HTML, CSS and JavaScript. No build step. Hosted as static files on Cloudflare Workers.

## Folder

```
public/            everything that goes on the website
  index.html       page 1: portfolio, games, design report popups
  colorwinner.html page 2: full Colorwinner design report
  css/site.css     all styles
  js/site.js       game boxes (Run, Stop, Fullscreen) and report popups
  js/wheel.js      counter wheel on page 2
  fonts/           Space Grotesk and Hanken Grotesk, self-hosted
  img/             game posters (+ add arjun.jpg here, see below)
  play/            the playable games, one folder each
  _headers         response headers for Cloudflare
wrangler.jsonc     Cloudflare config
```

## Run it on your PC

```
npm install
npx wrangler dev        # preview at http://localhost:8787
npx wrangler deploy     # publish to Cloudflare
```

## Things to change

- **Your photo:** save it as `public/img/arjun.jpg` (square, under 300 KB). It replaces the AM box automatically.
- **Swap in a full game (for example from itch.io):** in `public/index.html` change the game's `data-src="play/..."` to the new address. Change the "Open in new tab" link to the same address. Update the size text.
- **Another game on the page:** copy one `<article class="game">` block and one `<dialog class="report">` block.
- **Brotli (.br) Unity builds:** every file must be under 25 MiB on Cloudflare. If a build has a bigger file, host that game on itch.io or Cloudflare R2 and use its address in `data-src`. Add a `_headers` block for any folder that has `.br` files.
- **Links not added yet:** CrazyGames, LinkedIn and GitHub. Add them in the contact section of `index.html`.

## Big game files on R2

Files over 25 MiB go in the R2 bucket `games` and are served from `/games/<file name>`
by `src/worker.js` (the `GAMES` binding in `wrangler.jsonc`). Upload with the dashboard
(R2 > games > Upload) or:

```
npx wrangler login
npx wrangler r2 object put games/<file name> --file <path to file> --remote
```

Keys are flat (no folders). Do not set a Content-Encoding on Decompression Fallback builds.
