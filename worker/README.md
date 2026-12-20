# WorldForge AI proxy (optional)

- `worker.js`: the Cloudflare Worker that holds your OpenAI key and passes the game's requests to OpenAI with a fixed
  JSON schema (Structured Outputs). The game checks every answer against its own rules, so the AI can suggest orders,
  word a rival's reply or reword the chronicle, but never change a number. If the proxy fails, the game uses its built-in
  parser and scripted words.
- `TURN_ON_AI.html`: the step-by-step guide (open it in a browser).
- Tests: `node dev-tests/wf_worker_test.mjs ../index.html` runs the Worker against a fake OpenAI, then plays the game
  through it on localhost. No key or network needed.

Command line instead of the dashboard (optional): install Wrangler, then
`npx wrangler deploy worker/worker.js --name worldforge-proxy --compatibility-date 2026-12-01`
and add the secrets with `npx wrangler secret put OPENAI_API_KEY` and `npx wrangler secret put PASSPHRASE`.

Rules for this folder:
- Never commit an OpenAI key, a passphrase or a Cloudflare account ID. Those go only into the
  Worker's *Settings → Variables and Secrets* in the Cloudflare dashboard.
- Suggested model: `gpt-5.4-mini`. Reasoning effort is sent as `low` to reasoning models (set `REASONING_EFFORT` to change it).

## Updating the Worker (December 2026: AI credit counter)

The new worker.js also sends OpenAI's token counts back to the game, in a header called `X-WorldForge-Usage`. The game's 🪙 counter uses them to show what the AI has cost. If you skip this update, everything still works, but the counter has to estimate the cost from the length of the text.

To update, open the Worker in Cloudflare, tap **Edit code**, and replace all of the code with the new `worker/worker.js`. Then tap **Deploy**. Your variables and secrets stay as they are.
