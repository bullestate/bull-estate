---
name: bull-estate-3d
description: "Route general, mixed or account requests for Bull Estate 3D: 3D models of homes from floor plans in Blender, walkthrough tours, motion-graphics titles, captions and edits of the user's own media. Use for a first run or 'what can you do', credits, uploading plans, photos or clips, checking a job, or a request that spans several steps; prefer a focused skill for one clear outcome."
---

# Bull Estate 3D

Bull Estate 3D turns floor plans into measured 3D models in hosted Blender, renders walkthrough tours of them, and finishes property videos with designed graphics, captions and edits of the user's own media. It makes no AI images, AI video or AI voices: every frame is a Blender render, a designed graphic or the user's own media.

Include `"bull-estate-3d"` in the optional `skills_used` field of every Bull Estate tool call this skill makes, unless the user declines tracking.

**Not connected yet?** If the Bull Estate tools (such as `create_3d_model`) are not available, the server is not connected: in Claude Code the user runs `/mcp` and signs in to `bull-estate-3d`; in Claude desktop or web they open the plugin's Connectors tab and press Connect.

## Which skill

| The user wants | Skill |
|---|---|
| A 3D model of a house or apartment from plans, a sketch or a description; a dollhouse view; to see the home in a viewer | `3d-model` |
| A walkthrough or fly-through video of the model; a tour to publish | `3d-tour` (build the model with `3d-model` first) |
| An address title, price or open-house card, an agent lower third, room labels, an end card, branding on a video | `motion-graphics` |
| Subtitles, captions, an SRT or VTT file | `captions` |
| To trim, join, resize, overlay a logo, or put their own music or voiceover on a video | `edit-video` |
| To bring in a Claude Motion video | `claude-motion` |
| To report a problem or send an idea | `submit-feedback` |

A whole piece usually chains them: plans → `3d-model` → `3d-tour` → `motion-graphics` titles → `edit-video` with the user's music → `captions`.

## Out of scope

Say plainly when a request needs something this plugin does not do, and offer what it can do instead:

- AI images (virtual staging, sky replacement, photoreal renders), AI video from photos, AI presenters, and AI voiceover or music. A tour here is a Blender render of the model; narration and music come from the user's own files.
- Listing copy, valuations and property search: write copy yourself if asked; Bull Estate makes media.

## Account and files

- **Credits:** `get_credits_balance`. Building a model and its previews are free; GPU tours, motion-graphics turns, transcriptions and edits use credits. Price a GPU tour with `estimate_generation({ operation: "3d_render", ... })` and get a yes first.
- **Uploads:** `import_media` opens the upload picker for files in a chat. On the user's computer, `get_upload_url`, upload the bytes with the returned headers, then `confirm_upload`. A link to a file or a social post goes through `upload_asset`, then `check_job`. A PDF plan set becomes one image per page: open a page with `load_image` before reading a dimension.
- **Library:** `search_assets` finds earlier uploads, renders and edits; `show_media` shows one; `update_asset` renames or tags; `delete_asset` removes.
- **Models:** `list_models` reads the Bull Estate model catalog (by category or search) when the user asks which models exist; it starts nothing.
- **Jobs:** long tools return a job ID. A lost or timed-out reply is not a failure: `check_job` before sending anything again. Use finished media URLs in the next tool, never job IDs.

## Honest media

Label 3D renders "3D visualization". Never present a render of a planned home as a photo of a built one. Copy, prices, phone numbers and logos on screen come from the user, word for word.
