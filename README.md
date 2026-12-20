# Worldforge
Historical grand strategy game

Play: https://dylanpackard1111-web.github.io/Worldforge/

- `index.html` is the whole game (one file).
- `worker/` holds the optional AI proxy guide.
- `dev-tests/` holds Playwright test scripts and sample saves. The game never loads anything from it.

Tests (for developers): `node dev-tests/wf_m6_test.js index.html "iPhone 13"` and
`node dev-tests/wf_regression_test.js index.html "iPhone 13"` (needs Playwright).
