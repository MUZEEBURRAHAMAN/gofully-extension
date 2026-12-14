# Testing

Build the extension first: the end-to-end tests load `dist/`.

```bash
npm run build:extension
```

| Command | What it runs |
|---|---|
| `npm test` | Everything |
| `npm run test:video` | Recording and Video Studio |
| `npm run test:security` | Hardening, hostile page content, package and site checks |
| `npx playwright test 03-canvas` | One file, by part of its name |

Tests live in `tests/`: `e2e/`, `unit/`, `security/`, `visual/`. They are not shipped in the extension package.
Recordings are large: keep a few gigabytes of disk free, or add `--trace=off`.

Manual checks: [MANUAL_TESTING_GUIDE.md](MANUAL_TESTING_GUIDE.md).
