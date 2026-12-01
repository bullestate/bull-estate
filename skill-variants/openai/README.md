# OpenAI skill variants (ChatGPT + Codex package)

`scripts/build-openai-plugin.mjs` builds the OpenAI package from the common skills in `plugins/bull-estate/skills/`, then applies this folder:

| Path | Effect in the OpenAI package |
|---|---|
| `chatgpt-and-codex.md` | Copied into every skill as `references/chatgpt-and-codex.md` and linked at the end of its SKILL.md. A skill's Claude "Not connected yet?" line becomes the ChatGPT one. |
| `skills/<name>/` | A ChatGPT-only skill, or, when `<name>` matches a common skill, its replacement: the whole folder is used instead of the common one. Needs `SKILL.md` (frontmatter `name: <name>`) and `agents/openai.yaml`. Add it to the `bull-estate` router if users should be routed to it. |
| `exclude.txt` | Optional. One common skill name per line, left out of the OpenAI package. |

Every skill's `agents/openai.yaml` points at `https://app.bullestate.co/mcp/chatgpt` in the package. Claude, Cursor, OpenClaw and Codex-from-git installs keep the common skills on `/mcp`.
