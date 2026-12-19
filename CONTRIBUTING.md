# Contributing to ngx-app-tour

Thanks for your interest in ngx-app-tour. Bug reports, fixes, tests and documentation are all welcome.

## Reporting bugs

Open an [issue](https://github.com/hamdiwanis/ngx-app-tour/issues/new/choose) with:

1. what you expected, and what happened instead,
2. your `ngx-app-tour` and Angular versions, and the browser,
3. the smallest steps array and template that show the problem (a StackBlitz is ideal).

Security problems: please don't open a public issue. See [SECURITY.md](https://github.com/hamdiwanis/ngx-app-tour/blob/master/SECURITY.md).

## Development setup

You need Node.js 22.22 or newer and git.

```sh
git clone https://github.com/hamdiwanis/ngx-app-tour
cd ngx-app-tour
npm install
npm start          # the playground at http://localhost:4200
```

The library lives in `projects/ngx-app-tour`, the playground in `projects/demo`.

## Running tests

```sh
npm test           # unit tests (Vitest)
npm run build:lib  # the package, in dist/ngx-app-tour
```

Before sending a pull request, also run `npm run format`.

## Documentation

The site in `docs/` is built with [VitePress](https://vitepress.dev):

```sh
cd docs
npm ci
npm run dev     # live preview at http://localhost:5173/ngx-app-tour/
npm run build   # what CI publishes
```

Pages are plain Markdown. Live examples (`<LiveExample id="…" />`) embed the playground's `/embed/:id` pages, so run `npm start -- --port 4300` in the repository root while you work on them. The home page's animations live in `docs/.vitepress/theme`.

## Pull requests

- Keep each pull request to one change, and describe what it fixes and how you checked it.
- Add or extend a test in `projects/ngx-app-tour/src/lib/*.spec.ts`.
- Keep the library free of runtime dependencies beyond Angular.
- Public API changes need a line in `CHANGELOG.md` and an update to the docs.

## Code of conduct

This project follows the [Code of Conduct](https://github.com/hamdiwanis/ngx-app-tour/blob/master/CODE_OF_CONDUCT.md).

## License

By contributing, you agree that your contributions are licensed under the [MIT License](https://github.com/hamdiwanis/ngx-app-tour/blob/master/LICENSE).

## Releasing

1. Bump `version` in `projects/ngx-app-tour/package.json` and add the entry to `CHANGELOG.md`.
2. Merge to `master`.
3. Create a GitHub release tagged `v<version>` (for example `v2.1.0`).

The `release` workflow then tests, builds and publishes to npm through trusted publishing: no npm token is stored anywhere, and npm adds a provenance statement. Versions with a pre-release suffix (`2.1.0-rc.1`) go to the `next` tag.
