# Estate of the Art marketplace

The Claude plugin for [Estate of the Art](https://estateoftheart.app): listing photos, floor plans and architectural renders in, cinematic real-estate videos out, with voiceover or an on-camera presenter, captions and branded motion graphics.

The plugin and its skills are local and unpublished for now.

## Install locally

In Claude Code:

```text
/plugin marketplace add /Users/itay/Documents/dev/tinyworks/estate-of-the-art-plugin
/plugin install estate-of-the-art@estate-of-the-art-marketplace
```

Then run `/mcp`, pick `estate-of-the-art` and sign in. After editing skills, `/reload-plugins`.

## MCP server

`plugins/estate-of-the-art/.mcp.json` points at production, `https://estateoftheart.app/mcp`. For local development, change it to `http://localhost:3001/mcp` and run `pnpm dev` in the app repo.

Production is `https://estateoftheart.app/mcp`. Switch the URL in `.mcp.json` before publishing a version for real users.

## Layout

```
.claude-plugin/marketplace.json
plugins/estate-of-the-art/
  .claude-plugin/plugin.json
  .mcp.json
  README.md
  skills/<skill>/SKILL.md
  skills/<skill>/references/*.md
```

## Validate

```bash
claude plugin validate .
```

```bash
claude plugin validate plugins/estate-of-the-art
```
