# WorldForge developer testing

These tests are designed to run without an OpenAI API key and without making paid AI calls.

## One-time setup

From this directory:

```sh
npm ci
npx playwright install chromium
```

On Linux CI, use `npx playwright install --with-deps chromium`.

## Run the full suite

```sh
npm test
```

The suite runs, in order:

1. The long-running regression suite in headless Chromium using Playwright's iPhone 13 device profile.
2. The AI proxy integration test. It replaces calls to `https://api.openai.com/v1/responses` with deterministic fake responses, exercises the real Worker and game integration, and uses no key or network request to OpenAI.
3. The focused G40–G43 feature tests using the same iPhone profile.

Individual commands are available as `npm run test:regression`, `npm run test:worker`, and `npm run test:g40` through `npm run test:g43`.

## What this does and does not prove

- Playwright emulates an iPhone browser/device profile in Chromium. It checks responsive layout, touch events, map interaction, campaign setup, persistence and browser errors.
- It is not a real iPhone or Mobile Safari. In particular, it cannot fully reproduce the iOS keyboard, Safari zoom, or all device-specific behaviour.
- The fake OpenAI test verifies request/response schemas, proxy security gates, game integration, fallback behaviour and that the game validates AI-proposed orders. It does not evaluate the quality of a live model's historical reasoning.
- Deterministic simulation tests are repeatable and do not spend API credits.
- A green run means the listed automated checks passed; it is not a guarantee that every possible gameplay path is bug-free.

## Cost and safety rules

- Do not configure an OpenAI key for these tests.
- The fake OpenAI test uses an in-memory fetch stub and a local HTTP server.
- Do not point tests at a deployed paid proxy.
- Never put API keys or passphrases in the repository.
- Keep the existing game-side deterministic rules as the authority: AI can suggest structured orders, but only the turn resolver changes game state.

## CI

The GitHub Actions workflow runs this same suite for pull requests and pushes to `main`. It installs Playwright's Chromium browser and does not configure any AI credentials.
