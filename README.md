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

The `bull-estate` skill routes a request to the focused skill for it and handles the first run, credits, uploads and jobs. Each focused skill says what it makes and loads its full workflow from the Bull Estate server with `get_workflow`: the tool sequence, approval points, camera language, and the fidelity and labelling rules. Workflows update on the server, with no plugin release.

| Skill | What it does |
| --- | --- |
| [`bull-estate`](plugins/bull-estate/skills/bull-estate/SKILL.md) | Route general, mixed or account requests for Bull Estate, the real-estate video studio. |
| [`3d-model`](plugins/bull-estate/skills/3d-model/SKILL.md) | Build and edit a hosted Blender 3D model of a property from floor plans, sections, elevations, renders or a description, step by step, with a preview render after each step and an interactive viewer for the user. |
| [`walkthrough`](plugins/bull-estate/skills/walkthrough/SKILL.md) | Turn a hosted 3D model into a walkable browser tour with room sizes, a tape measure and a top view, as a public link that opens on a computer or phone with no account. |
| [`continuous-tour`](plugins/bull-estate/skills/continuous-tour/SKILL.md) | Produce a long, continuous walkthrough film that stays true to the plans: a validated Blender model and camera route, approved room designs, Seedance takes guided by the Blender video, a roof-off ascent into the furnished floor plan, and one timed music cue; or a 30-60 second music-driven cinematic one-shot with no cuts. |
| [`floorplan-to-video`](plugins/bull-estate/skills/floorplan-to-video/SKILL.md) | Entry point for a 2D floor plan, a raw design sketch or an off-plan layout: hands the whole job to `continuous-tour` (Blender model, camera route, Seedance guided by the Blender video). |
| [`listing-video`](plugins/bull-estate/skills/listing-video/SKILL.md) | Turn real listing photos of a home into a cinematic property tour video, a 16:9 master plus a 9:16 cut, with slow dolly, push-in, reveal and parallax moves that keep every room exactly as photographed. |
| [`virtual-staging`](plugins/bull-estate/skills/virtual-staging/SKILL.md) | Virtually stage empty or vacant rooms from real listing photos: furnished stills in a chosen style, before/after comparisons and short staged video clips, labelled 'Virtually staged'. |
| [`render-to-film`](plugins/bull-estate/skills/render-to-film/SKILL.md) | Turn architectural visualizations and CGI renders of a development into a cinematic launch film: aerial and facade moves, lobby and amenity sequences, unit interiors, views, narration and a developer end card, labelled as an artist's impression. |
| [`property-film`](plugins/bull-estate/skills/property-film/SKILL.md) | Turn the client's mixed material for one property (renders, photos, logos, brochures, their own footage) into a scripted ad: research and script first, narration recorded first, shots cut to its words with bold camera moves, and a closer on the project's hero frame with its logo and call to action. |
| [`twilight-luxury`](plugins/bull-estate/skills/twilight-luxury/SKILL.md) | Give exterior and view shots a luxury finish: day-to-dusk twilight conversion, sky replacement, glowing windows, moving clouds and water, a slow drone-feel rise, and a day-to-night time-lapse, with before/after and an 'AI-enhanced' label. |
| [`presenter-video`](plugins/bull-estate/skills/presenter-video/SKILL.md) | Put an on-camera presenter in a property video: a stock agent, architect or designer Character, or the user's own digital twin, standing in the real rooms and speaking the script in their saved voice, intercut with tour shots. |
| [`voiceover`](plugins/bull-estate/skills/voiceover/SKILL.md) | Write and record property narration: a listing script timed to the shots, spoken by a stock narrator or the user's own Character, in English with ElevenLabs or Hebrew with Deepdub, with correct prices, addresses and names. |
| [`music`](plugins/bull-estate/skills/music/SKILL.md) | Generate a music bed for a property video with ElevenLabs Music: a calm underscore under narration, a punchy track for a reel, an intro or outro sting, timed to the video's length, then laid on the timeline so it dips under the voice. |
| [`characters`](plugins/bull-estate/skills/characters/SKILL.md) | Browse the stock presenters and narrators (luxury agent, neighbourhood agent, architect, interior designer, English and Hebrew voices) or create the user's own Character: an approved character sheet plus a stock, designed or consented cloned voice. |
| [`captions`](plugins/bull-estate/skills/captions/SKILL.md) | Add subtitles to a property video: burned-in captions in a clean, highlighted or bold reel style, or a sidecar SRT/VTT file for YouTube and listing portals, in English, Hebrew (right to left) and other languages, with street, agent and brand names spelled right. |
| [`motion-graphics`](plugins/bull-estate/skills/motion-graphics/SKILL.md) | Add branded motion graphics to a property video through the cloud motion agent: an opening title with the address, 'Just listed' or open-house badges, price tag, room labels, beds/baths/size callouts, the agent's lower third, a location card, a before/after wipe and an end card with logo and contact. |
| [`social-reel`](plugins/bull-estate/skills/social-reel/SKILL.md) | Make a vertical 9:16 property reel of 15 to 30 seconds for Instagram Reels, TikTok or YouTube Shorts: hook in the first second, quick 2 to 3 second shots, on-screen text, captions, price and call to action. |
| [`submit-feedback`](plugins/bull-estate/skills/submit-feedback/SKILL.md) | Send actionable product and quality feedback to the Bull Estate team when the user asks or agrees to send a report: a tool failure, a bad staging or video result, a confusing step, a missing feature, or praise. |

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
