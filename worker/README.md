# WorldForge AI proxy (optional)

The step-by-step guide for turning on AI is `TURN_ON_AI.html` in this folder (open it in a browser).

**Missing piece:** the guide refers to `worker.js` (the Cloudflare Worker code). That file was not
among the files handed over from the Milestone 5 build, so it is not committed here yet. Add it to
this folder when it turns up.

Rules for this folder:
- Never commit an OpenAI key, a passphrase or a Cloudflare account ID. Those go only into the
  Worker's *Settings → Variables and Secrets* in the Cloudflare dashboard.
- Suggested model: `gpt-5.4-mini`. `gpt-5.4-nano` is no longer suggested because OpenAI marks it deprecated.
