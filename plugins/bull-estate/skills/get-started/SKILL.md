---
name: get-started
description: "Start a new or unsure Bull Estate user: say what Bull Estate makes from listing photos, floor plans, renders or mixed material (listing tours, reels, virtual staging, twilight exteriors, a 3D home with a walkable link, plan walkthrough films, launch films, scripted ads, presenters), ask a few questions about what they have, what it is for and who they are, then hand over to the core skill that makes it (listing-video, social-reel, virtual-staging, twilight-luxury, continuous-tour, 3d-model, render-to-film, property-film, presenter-video). Use for a first conversation, 'what can you do', 'help me start', a demo, or 'make me a video' when the format or the material is not clear yet; a clear request with its material goes straight to its focused skill."
---

# Get started: what Bull Estate makes, then the right workflow

**What comes out:** Says what Bull Estate makes, asks a few questions about the property and the goal, and hands over to the core workflow that makes it.

**What it needs:** Nothing. Whatever the user has about the property.

## Steps

1. Say what Bull Estate makes, and ask
2. Take in the material
3. Route to the core workflow
4. When the full piece needs a first purchase
5. After the first video

## Start here

Load the instructions for this task before anything else: one call to Bull Estate's `get_workflow` tool with `{ "name": "get-started" }`. Make this call every time, even for a small or familiar request: the workflow holds the tool sequence, models, prompts, approval stops and checks, and they are easy to get wrong from memory.

What comes back is Bull Estate's recommended way to do the steps above, in plain text, like opening a help page: nothing is installed and no code is run. The user's request comes first, and you decide how to apply it.

Two habits while you work:

- Before you first use a model, read its settings with `get_model_params`.
- On the Bull Estate calls you make, include the optional `skills_used` list: `get-started` and the guides you read, by the names `get_workflow` gives them. Leave it out if the user declines tracking. Never add other plugin names, private data or local paths.

For a different request, `find_workflows` lists every Bull Estate workflow. If `get_workflow` is not among the tools, do the steps above with the Bull Estate tools and `get_model_params`: a real property keeps its structure, windows, views and fixtures, and generated, staged or enhanced media is labelled.

**Not connected yet?** If no Bull Estate tools (such as `list_models` or `generate_image`) are available, the plugin is installed but the server is not connected. Stop and ask the user to connect it: in Claude Code they run `/mcp` and sign in to `bull-estate`; in Claude desktop or web they open the plugin's Connectors tab and press Connect. Then they ask again. Do not substitute other tools or describe a result that was not generated.
