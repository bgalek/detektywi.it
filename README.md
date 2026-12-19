# detektywi.it

```sh
npm create astro@latest -- --template blog
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

Features:

- ✅ Minimal styling (make it your own!)
- ✅ 100/100 Lighthouse performance
- ✅ SEO-friendly with canonical URLs and Open Graph data
- ✅ Sitemap support
- ✅ RSS Feed support
- ✅ Markdown & MDX support

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── content/
│   ├── layouts/
│   └── pages/
├── astro.config.mjs
├── README.md
├── package.json
└── tsconfig.json
```

Astro looks for `.astro` or `.md` files in the `src/pages/` directory. Each page is exposed as a route based on its file name.

There's nothing special about `src/components/`, but that's where we like to put any Astro/React/Vue/Svelte/Preact components.

The `src/content/` directory contains "collections" of related Markdown and MDX documents. Use `getCollection()` to retrieve posts from `src/content/blog/`, and type-check your frontmatter using an optional schema. See [Astro's Content Collections docs](https://docs.astro.build/en/guides/content-collections/) to learn more.

Any static assets, like images, can be placed in the `public/` directory.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/` and refresh Algolia |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## Algolia search

The homepage searches the `blog` Algolia index with the public Search API key; if Algolia is unavailable, it falls back to filtering the posts already rendered on the page. The search key is intended for browser use. The Admin API key is only needed when rebuilding the index and must never be exposed to the browser or committed.

`npm run build` automatically runs `npm run algolia:index` after Astro finishes, using npm's `postbuild` lifecycle hook. For Cloudflare Pages, set `ALGOLIA_ADMIN_API_KEY` as a secret under your project’s **Settings → Variables and Secrets** so it is available during the build. Do not use a `PUBLIC_` variable for this write-capable key. Since indexing replaces all records in the `blog` index, make sure preview builds are not configured to run with this secret unless you want them to update the shared index too.

For local builds, copy `.env.example` to `.env` and set `ALGOLIA_ADMIN_API_KEY` to a write-capable key from your Algolia dashboard. The indexing script configures Polish indexing, query processing, and inflection handling. It waits for the clear and record-save operations to finish, but submits settings and continues without waiting for Algolia to publish that settings task:

```sh
npm run algolia:index
```

To validate the posts and URLs without contacting Algolia or requiring an Admin API key:

```sh
npm run algolia:index -- --dry-run
```

The browser configuration can be overridden with `PUBLIC_ALGOLIA_APP_ID`, `PUBLIC_ALGOLIA_SEARCH_API_KEY`, and `PUBLIC_ALGOLIA_INDEX_NAME` during the Astro build.

## 👀 Want to learn more?

Check out [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).

## Credit

This theme is based off of the lovely [Bear Blog](https://github.com/HermanMartinus/bearblog/).
