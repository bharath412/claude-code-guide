# Claude Code Field Guide

An interactive, independent learning site built with React and Vite. Chapters, examples, command references, and glossary definitions are prerendered into static HTML. The labs run locally in the browser and do not call Claude or execute copied commands.

## Local development

Requires Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

## Production build

```sh
npm run build
npm run preview
```

Vite builds the browser bundles and a temporary server bundle. The prerender script uses the server bundle to write the complete reading experience to `dist/index.html`. Only `dist` is served.

## Cloudflare

The supplied Wrangler configuration publishes `dist` as Workers Static Assets. After building, run `npx wrangler deploy` from the project root using your Cloudflare account. Change the Worker name in `wrangler.jsonc` if it is already in use.

For an existing Pages project, set the build command to `npm run build` and the output directory to `dist`, or upload the contents of `dist` directly. The site needs no environment variables, server functions, Claude credentials, or database.

- [Cloudflare Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/)
- [Cloudflare Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)

## Project layout

- `src/content.js` holds the curriculum, command library, glossary, and links to primary sources.
- `src/App.jsx` provides the reading experience and reference tools.
- `src/Labs.jsx` and `src/ModelLab.jsx` implement the browser simulations.
- `src/ModelScene.jsx` is the optional WebGL scene. The model comparison and chapter still work without it.
