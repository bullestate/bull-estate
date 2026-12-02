# Bull Estate 3D

Floor plans to 3D homes, walkthrough tours and finished property videos, inside Claude.

In Claude Code:

```text
/plugin marketplace add bullestate/bull-estate
/plugin install bull-estate-3d@bull-estate
```

In Claude desktop or on the web, add it from the plugin directory, then press Connect and sign in.

Bull Estate 3D builds a measured 3D model of a home in hosted Blender from floor plans, sketches, sections or the architect's renders. You see it in an interactive viewer (orbit, zoom, lift the roof, fly to each room), and Blender renders walkthrough tours of it on GPUs. Then you finish the video: designed motion graphics with the address, price, rooms and the agent's details, captions in English, Hebrew and other languages, and edits of your own photos, clips, music and voiceover.

It makes no AI images, AI video or AI voices. Everything on screen is either a Blender render of the model, a designed graphic, or media you supplied.

## What you can ask for

- "Build a 3D model of this floor plan and show it to me."
- "Make a 30-second walkthrough of the ground floor, then add the address and price as titles."
- "Add Hebrew captions to my listing video."
- "Put an agent lower third with my name, phone and logo on this clip."
- "Join these clips with my music track under them."
- "Save this Claude Motion video to my library and caption it."

## Skills

| Skill | What it covers |
|---|---|
| `bull-estate-3d` | What the plugin does, credits, uploads, and which skill fits a request |
| `3d-model` | Building and editing the Blender model from plans, step by step, with a preview after each step |
| `3d-tour` | Tour cameras, GPU walkthrough renders, and finishing the tour into one video |
| `motion-graphics` | Titles, price and open-house cards, agent lower thirds, room labels, end cards |
| `captions` | Burned-in captions or SRT/VTT files, including right-to-left languages |
| `edit-video` | Trimming, joining, resizing, overlays and adding the user's own music or voiceover |
| `claude-motion` | Importing Claude Motion videos into the library to edit and caption |
| `submit-feedback` | Sending a bug report, idea or praise to the Bull Estate team |

## How it works and what it sends

The plugin connects Claude to one remote MCP server, `https://app.bullestate.co/mcp/claude`, run by Bull Estate. You sign in with a Bull Estate account the first time. Files you upload, the 3D models, renders and edited videos are stored in your Bull Estate library. Nothing runs on your computer, and the plugin sends nothing to any other service.

Building a model and its preview renders are free. GPU tour renders, motion-graphics turns, transcriptions and video edits use Bull Estate credits; each tool says what it costs before or when it runs.

- Privacy policy: https://bullestate.co/privacy/
- Terms: https://bullestate.co/terms/
- Help and setup: https://bullestate.co/how-to-connect/

## License

Apache-2.0
