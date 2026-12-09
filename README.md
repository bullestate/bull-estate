# Bull Estate

**A real-estate video plugin for Claude, Claude Code, ChatGPT and Codex.** Start from a sketch, a 2D floor plan or listing photos. Bull Estate builds a Blender 3D model of the home, renders visualizations that stay true to that model, and cuts them into narrated listing films with captions and the agent's branding.

> [bullestate.co](https://bullestate.co) | [Pricing](https://bullestate.co/pricing/) | [Install guide](https://bullestate.co/how-to-connect/)

Everything runs on Bull Estate's hosted MCP server at `https://app.bullestate.co/mcp`. You sign in once in the browser; there are no API keys to copy, and one account and credit balance work in every client.

---

## Install

### Claude Code

```text
/plugin marketplace add bullestate/bull-estate
/plugin install bull-estate@bull-estate
```

Then run `/mcp`, select **bull-estate** and sign in. The plugin brings the connection and all the skills below.

### Claude.ai and Claude Desktop

1. Open **Customize** → **Plugins** in [Claude](https://claude.ai/plugins). Under **Personal plugins**, click **+** → **Add marketplace** and paste `bullestate/bull-estate`.
2. Add Bull Estate.
3. Open the plugin's **Connectors** tab, press **Connect**, click **Add** and sign in.

The plugin brings the connection and all the skills below, and appears in Claude Desktop and on mobile too. Only want the tools, without the skills? Add a custom connector with `https://app.bullestate.co/mcp` instead ([claude.ai/customize/connectors](https://claude.ai/customize/connectors?modal=add-custom-connector)).

Use one of the two, not both: two connections to the same server make Claude's sign-in fail. On Team and Enterprise plans, an admin may need to allow custom connectors and plugins.

### ChatGPT

Until Bull Estate is listed in ChatGPT's directory, upload the plugin yourself:

1. Download [bull-estate-chatgpt.zip](https://bullestate.co/downloads/bull-estate-chatgpt.zip). Keep it zipped.
2. Open [ChatGPT Plugins](https://chatgpt.com/plugins), select **Add**, then **Upload plugin archive**, and pick the ZIP.
3. Install Bull Estate and sign in.
4. In a new chat, type `@` and pick **Bull Estate**.

Your plan or workspace policy decides whether you can upload plugins. Without **Upload plugin archive**, use **Add** → **Add custom MCP server** with `https://app.bullestate.co/mcp` and OAuth if your workspace offers it. The ZIP is built with `node scripts/build-openai-plugin.mjs --public`.

### Codex

Update Codex first; older versions can't complete Bull Estate's sign-in.

```bash
codex plugin marketplace add bullestate/bull-estate
codex plugin add bull-estate@bull-estate
codex mcp login bull-estate
```

The plugin brings the connection and all the skills below. The last command opens the browser sign-in. Then start a new Codex session and ask it to use Bull Estate. If you added the server with `codex mcp add` before, remove it first with `codex mcp remove bull-estate`.

### Cursor, Hermes and other agents

The same skills and server are packaged for other clients, following the Agent Plugins layout:

- **Codex** reads `.agents/plugins/marketplace.json` and `plugins/bull-estate/.codex-plugin/plugin.json`; each skill's `agents/openai.yaml` names the Bull Estate server.
- **Cursor** reads `.cursor-plugin/marketplace.json` and `plugins/bull-estate/.cursor-plugin/plugin.json`. To test locally, link the plugin folder: `ln -s /path/to/bull-estate/plugins/bull-estate ~/.cursor/plugins/local/bull-estate`.
- **Hermes and other Agent Plugins v1 clients** read `plugins/bull-estate/plugin.json` and `mcp.json`. With Hermes, connecting the server directly is the reliable path: `hermes mcp add bull-estate --url https://app.bullestate.co/mcp --auth oauth`, then `hermes mcp login bull-estate`.

---

## What you get

### Skills

The `get-started` skill runs the first conversation and hands over to the skill that makes the piece. Each skill says what it makes and loads its full workflow from the Bull Estate server with `get_workflow`: the tool sequence, approval points, camera language, and the fidelity and labelling rules. Workflows update on the server, with no plugin release.

| Skill | What it does |
| --- | --- |
| [`get-started`](plugins/bull-estate/skills/get-started/SKILL.md) | A first conversation: what Bull Estate makes, a few questions about the property and the goal, then the skill that makes it. |
| [`walkthrough`](plugins/bull-estate/skills/walkthrough/SKILL.md) | Turn a hosted 3D model into a walkable browser tour with room sizes, a tape measure and a top view, as a public link that opens on a computer or phone with no account. |
| [`continuous-tour`](plugins/bull-estate/skills/continuous-tour/SKILL.md) | Produce a long, continuous walkthrough film that stays true to the plans: a validated Blender model and camera route, approved room designs, Seedance takes guided by the Blender video, a roof-off ascent into the furnished floor plan, and one timed music cue; or a 30-60 second music-driven cinematic one-shot with no cuts. |
| [`property-film`](plugins/bull-estate/skills/property-film/SKILL.md) | Turn the client's mixed material for one property (renders, photos, logos, brochures, their own footage) into a scripted ad: research and script first, narration recorded first, shots cut to its words with bold camera moves, and a closer on the project's hero frame with its logo and call to action. |

### MCP tools

One connection to the server gives every client these tools:

| Category | Tools |
| --- | --- |
| **Image** | `generate_image`, `load_image` |
| **Video** | `generate_video`, `check_job` |
| **3D models** | `create_3d_model`, `run_3d_python`, `get_3d_model`, `show_3d_model`, `render_3d_video` |
| **Video Box and motion graphics** | `create_video_box`, `video_box_exec`, `review_video_box`, `show_video_box`, `list_video_boxes`, `update_video_box`, `render_video_box`, `run_video_box_agent` (the video agent); `generate_motion_graphics` only in the 3D plugin's directory listing |
| **Speech and music** | `generate_speech`, `design_voice`, `clone_voice`, `transcribe`, `generate_music`, `list_speech_pronunciations`, `add_speech_pronunciations`, `delete_speech_pronunciations` |
| **Media editing** | `trim_video`, `scale_video`, `extract_frames`, `merge_media`, `add_audio_to_video`, `overlay_images`, `stitch_clips`, `add_subtitles`, `show_media` |
| **Models** | `list_models`, `get_model_params` |
| **Assets** | `search_assets`, `update_asset`, `delete_asset`, `upload_asset`, `import_media`, `get_upload_url`, `confirm_upload`; `import_chatgpt_media` in ChatGPT |
| **Characters** | `search_characters`, `create_character`, `update_character`, `delete_character` |
| **Video projects** | `create_video_project`, `update_video_project`, `get_video_project`, `list_video_projects`, `delete_video_project`, `render_video_shots`, `assemble_video` |
| **Feedback** | `submit_feedback` |
| **Cost and account** | `estimate_generation`, `manage_account`, `get_credits_balance` |

---

## Models

| Kind | Models |
| --- | --- |
| Video | Seedance 2.5, Seedance 2.5 Flash and Seedance 2.0 Mini (a 480p draft first, 1080p for approved takes), Kling 4.0 Omni (first and last frames, references, native sound), MAGI-2, Wan 3.0 |
| Images | GPT Image 2.5, Seedream 5.5 |
| 3D | Blender, rendered with Cycles on cloud GPUs |
| Speech and music | ElevenLabs (voices, voice design, voice cloning, transcription and music), Deepdub for Hebrew |

The live catalog comes from `list_models`, and `get_model_params` returns each model's settings, limits and directing guide.

---

## Credits and pricing

Bull Estate runs on credits; one credit is one cent. The price of each image, video, voice or GPU tour shows before anything renders, and failed renders are refunded. Building the 3D model and its preview renders are free. Current prices are at [bullestate.co/pricing](https://bullestate.co/pricing/); questions go to [hello@bullestate.co](mailto:hello@bullestate.co).

---

## Honest listings

In photos of a real listing, Bull Estate never changes the structure, windows, views or fixed fixtures; only what you ask for changes. Staged, AI-enhanced and generated media carries a label by default ("Virtually staged", "AI-enhanced", "AI visualization", "Artist's impression" or "AI-generated presenter"), and the original photos are kept and delivered alongside, as California AB 723 and most MLS rules require.

---

## Repository layout

```
.claude-plugin/marketplace.json     Claude marketplace
.agents/plugins/marketplace.json    Codex marketplace
.cursor-plugin/marketplace.json     Cursor marketplace
plugins/bull-estate/
  .claude-plugin/plugin.json        Claude plugin manifest
  .codex-plugin/plugin.json         Codex plugin manifest
  .cursor-plugin/plugin.json        Cursor plugin manifest
  .mcp.json                         The Bull Estate MCP server (Claude, Codex)
  mcp.json, plugin.json             Portable Agent Plugins v1 manifests (Cursor, Hermes)
  package.json                      Package metadata for npm
  skills/<skill>/SKILL.md           One skill per outcome
  skills/<skill>/agents/openai.yaml Codex and ChatGPT skill metadata
openai/                             ChatGPT and Codex directory listing, review cases, /mcp/chatgpt server
skill-variants/openai/              ChatGPT and Codex notes, ChatGPT-only or replacement skills
scripts/
  validate-skills.sh                Skill and manifest checks (CI)
  version-sync.sh                   Sets one version in every manifest
  build-openai-plugin.mjs           Builds the ChatGPT and Codex directory ZIP (see openai/README.md)
```

Check everything with `bash scripts/validate-skills.sh` and `claude plugin validate .`; CI runs both on every push. Release with `bash scripts/version-sync.sh X.Y.Z`.

---

## License

[Apache-2.0](LICENSE)
