# OpenAI plugin package (ChatGPT + Codex directory)

The OpenAI directory gets the same plugin as every other marketplace, with these differences:

| File | Purpose |
|---|---|
| `mcp.json` | Ships at the ZIP root: the `bull-estate` server on the ChatGPT surface, `https://app.bullestate.co/mcp/chatgpt` (no in-chat credit purchase). |
| `plugin.openai.json` | Package name, version, listing description, keywords and `extensions.com.openai`: listing, onboarding skill, review cases, commerce statement and release notes. The builder adds the reviewer demo URL. |
| `../skill-variants/openai/` | What the ChatGPT skills add or change: the ChatGPT and Codex notes on every skill, ChatGPT-only or replacement skills, and skills left out. See its README. |

The listing icon is the plugin icon, `plugins/bull-estate/.claude-plugin/icon.png`, shipped as `assets/icon.png`.

Build:

```bash
node scripts/build-openai-plugin.mjs          # writes local/submission/bull-estate-openai-<version>.zip
node scripts/build-openai-plugin.mjs --check  # validate only (runs in CI)
```

The build copies `plugins/bull-estate`, drops other platforms' manifests, applies the skill variants, checks the limits from OpenAI's submission guide (listing text may not name other AI models or platforms), and zips the plugin root.

The reviewer demo video URL is private. Set `OPENAI_DEMO_RECORDING_URL` or put `{ "demo_recording_url": "..." }` in `local/submission/openai-private.json` (gitignored). Reviewer credentials are never in the package; enter them in the dashboard, on a demo account with credits for the review cases.

First submission:

1. Create the app in the OpenAI dashboard. Put its domain challenge token in the server (`pages/api/well-known/openai-apps-challenge.ts` or `OPENAI_APPS_CHALLENGE_TOKEN`) and deploy, so `https://app.bullestate.co/.well-known/openai-apps-challenge` serves it.
2. Build and upload the ZIP under Plugins → Upload plugin.
3. Once the portal assigns the plugin ID (`app-…`), set it as `name` in `plugin.openai.json`: later uploads must carry it.

For each release: update the skills, bump `version` and `publication.release_notes` in `plugin.openai.json`, build, upload. MCP server changes don't need a new ZIP; deploy the server, then use Rescan in the portal.
