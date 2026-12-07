# automate-test-kit

A small Playwright and TypeScript framework for web UI and API tests. Point it at a web app through environment variables. A demo todo app is included, so it runs offline after install.

## Quick start

```sh
npm ci
npx playwright install chromium
npm test
```

| Script                       | Runs                               |
| ---------------------------- | ---------------------------------- |
| `npm test`                   | UI (Chromium) and API tests        |
| `npm run test:ui`            | UI tests in Chromium               |
| `npm run test:api`           | API tests, no browser              |
| `npm run test:smoke`         | Tests tagged `@smoke`              |
| `npm run test:headed`        | UI tests with a visible browser    |
| `npm run test:debug`         | UI tests in the Inspector          |
| `npm run report`             | Opens the HTML report from CI mode |
| `npm run lint` / `typecheck` | ESLint, Prettier, TypeScript       |

New to Playwright? Take the [short course](docs/learn/README.md).

## Point it at a different site

Copy `.env.example` to `.env`, or set variables in the shell.

| Variable         | Meaning                       | Default                 |
| ---------------- | ----------------------------- | ----------------------- |
| `BASE_URL`       | Web app under test            | `http://127.0.0.1:3210` |
| `API_URL`        | API root                      | `BASE_URL`              |
| `APP_USERNAME`   | Login user                    | `demo` (local only)     |
| `APP_PASSWORD`   | Login password                | `demo123` (local only)  |
| `ALL_BROWSERS=1` | Adds Firefox and WebKit       | off                     |
| `MOBILE=1`       | Adds a Pixel 7 Chrome project | off                     |

Install extra browsers first: `npx playwright install firefox webkit`.

Config changes the target. The page objects, API paths and expected texts match the demo app, so edit `src/pages`, `src/components`, `src/api` and `tests` for your app.

For a local `BASE_URL`, Playwright starts the demo app on that port. Outside CI it reuses a server that already runs there, so start your own local app first.

The tests create and delete todos. Do not point them at production data.

## Add a page object and a test

1. Add a page object in `src/pages`. Expose actions, and use role, label or test id locators.

```ts
export class SettingsPage extends BasePage {
  protected readonly path = '/settings';
  readonly toast = new Toast(this.page);

  async rename(name: string): Promise<void> {
    await this.page.getByLabel('Display name').fill(name);
    await this.page.getByRole('button', { name: 'Save' }).click();
  }
}
```

2. Add it to `src/fixtures/index.ts`.

```ts
settingsPage: async ({ page }, use) => use(new SettingsPage(page)),
```

3. Add a spec in `tests/ui`. Import `test` and `expect` from `src/fixtures`.

```ts
test('renames the user', { tag: '@regression' }, async ({ settingsPage }) => {
  await settingsPage.goto();
  await settingsPage.rename('Sam');
  await expect(settingsPage.toast.message).toHaveText('Saved');
});
```

Tests run in parallel against shared data. Create data with `newTodo()`, which deletes it after the test. Assert on that unique text, never on list counts.

## Tagging

Tag a test with `{ tag: '@smoke' }` or `{ tag: '@regression' }`.

```sh
npx playwright test --grep @smoke
npx playwright test --grep-invert @regression
```

## Debugging

- UI mode: `npx playwright test --ui`
- Inspector: `npx playwright test todo --debug`
- Trace: `npx playwright test --trace on`, then `npx playwright show-trace <path to trace.zip>`

## Visual snapshots

Baselines are specific to the platform and the project. Only macOS (`darwin`) baselines for `chromium` and `mobile-chrome` are committed, so the visual test fails on Linux until you add one. Create it with Docker and commit the PNG:

```sh
docker run --rm --ipc=host --platform linux/amd64 -v "$PWD":/work -v /work/node_modules -w /work \
  mcr.microsoft.com/playwright:v1.65.2 \
  sh -c "npm ci && npx playwright test visual --update-snapshots"
```

Firefox and WebKit need their own baselines too. After an intended UI change, update the baselines with `npx playwright test visual --update-snapshots`.

## CI

`.github/workflows/playwright.yml` runs the tests in Chromium. It is manual only: start it from the Actions tab or with `gh workflow run playwright.yml`. It uploads the HTML report and `test-results` (traces, videos, JUnit XML).

Traces and reports can contain credentials and session cookies. Use a test account for a real site, and pass it through repository secrets.

## Folder map

```
demo-app/      demo web app and REST API (local only)
docs/learn/    Playwright course for this repo
src/config/    typed environment settings
src/pages/     page objects
src/components/ shared UI parts
src/api/       API client
src/data/      test data factories
src/fixtures/  extended test and expect
src/utils/     logger, polling, accessibility check
tests/setup/   logs in once, saves .auth/user.json
tests/ui/      browser tests
tests/api/     API tests
```
