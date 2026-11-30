---
name: floorplan-to-video
description: "Turn a 2D floor plan, a raw design sketch or an off-plan layout into photoreal rooms and a walkthrough video: a 3D overview, eye-level room stills in one consistent finish, then a tour. Use for floor plan to video, plan to 3D rooms, visualizing an apartment before it is built or furnished; real photos of a finished home are listing-video."
---

# Floor plan to photoreal rooms and walkthrough

The plan is the ground truth. It becomes a 3D overview the user checks, then one eye-level still per room in one finish palette, then a walkthrough. Everything made here is a visualization and is labelled as one.

**The user provides:** a floor plan (image, PDF or sketch), optional dimensions, ceiling height, finishes, style, a few reference photos, property facts.
**They get:** a 3D overview of the layout, a photoreal still per room, a 30 to 60 second walkthrough in 16:9 (and 9:16), labelled "Visualization: AI-generated from the floor plan".

## House rules

- **Examples first.** Before writing any prompt, call `search_examples` with the user's goal. When one fits, `get_example({ id_or_slug })` and reuse its prompt, model and settings with the user's own media and facts.
- **Read the model first.** Call `get_model_params({ model })` before the first use of each model in the conversation. It wins over this page.
- **The plan stays true.** Every wall, door, door swing, window, room proportion and ceiling height comes from the plan. Never add a room, window, door or balcony it does not show. When the plan is unclear, ask.
- **Disclose.** Everything here is labelled "Visualization: AI-generated from the floor plan; furnishings and finishes are illustrative", on by default. Keep the plan and give its URL. The label comes off only when the user asks.
- **Stills before video.** Show the overview and each room still and stop for approval.
- **Price before spending.** Before each batch, `estimate_generation` for the batch and give the total beside `get_credits_balance`.
- **One approval per batch.** Renders follow the account's Review or Auto setting. In Review, say how many approvals wait and the total, then stop.
- **No extra takes.** One attempt per requested image or clip; a redo needs the user's word.
- **Lost is not failed.** After a timeout, `check_job` before sending anything again. Give tools finished URLs, never job ids.
- **Keep the model** the user names; never switch silently. Argument names not given here are in each tool's own schema.

## Models

| | Model | What to know |
|---|---|---|
| Recommended, overview | `image/gpt-image-2.5-sunburst` | Reads plans and labels best. `extras.quality: "high"` |
| Recommended, rooms | `image/seedream-5.5` | Holds one finish across many rooms from up to 10 references. `extras.resolution: "2K"`. Plain `Image 1` labels |
| Alternative, rooms | `image/gpt-image-2.5-sunburst` | When a room needs exact layout control or Seedream drifts |
| Video | `video/seedance-2.5` | Room clips from stills, or a guided walk from many references (up to 30). 480p draft, then 1080p with `extras.draft_job_id` |
| On request | `video/seedance-2.5-flash`, `video/wan-3.0`, `video/wan-3.0-prime`, `image/gpt-image-2.5-flare` | Wan tokens are `Image 1`, Seedance `@Image1` |

## 1. Examples and the plan

1. `search_examples({ query: "floor plan to walkthrough <style>", output_type: "video" })`; open a fit with `get_example`.
2. Upload the plan and any references. A PDF uploads as it is: the result lists its pages (the first 30) as image assets. Open the plan page with `load_image` before you read it, and use that page's URL as the plan image, never the PDF's.
3. Read the plan with `references/plan-reading.md` and write the **room table**: each room's name, size, windows (wall and count), doors (to where, swing), fixed items (kitchen run, bath, shower, built-in wardrobes), and the north arrow if shown. Show it to the user with any question about unclear marks. **Stop until they confirm it.**
4. Agree the finish in one question: style, floor material, wall colour, kitchen and bath finishes, time of day. Write it as one **finish line** that every room prompt repeats word for word.

## 2. The 3D overview and stop

`get_model_params({ model: "image/gpt-image-2.5-sunburst" })`, then `generate_image` with `image_url` the plan, `aspect_ratio: "16:9"`, `extras.quality: "high"`:

```text
Image 1 is the floor plan. Make a photoreal 3D cutaway of exactly this layout seen from above at a 45-degree angle, roof removed, walls extruded to {ceiling height} m: the same walls, doors, windows and room proportions as Image 1, nothing added or moved. Furnish each room to scale in this finish: {finish line}. Soft daylight from the windows. No labels, no dimensions, no people, no text.
```

The user checks walls, doors, windows and room count against the plan. **Stop until they approve the overview.**

## 3. Room stills

For each room, one eye-level still from where a photographer would stand (usually a corner or the doorway, looking at the room's best side). `get_model_params({ model: "image/seedream-5.5" })`, then `generate_image`:

| Setting | Value |
|---|---|
| `model` | `image/seedream-5.5` |
| `image_url` | the approved overview |
| `extras.image_urls` | the plan, then the first approved room still (for every room after the first), then style references |
| `aspect_ratio` | `16:9` |
| `extras` | `{ "resolution": "2K" }` |

```text
Image 1 is the approved 3D overview and Image 2 the floor plan of this home. Show the {room} at eye level, standing at {position} and looking toward {wall or window}. It is {w} by {d} m with a {h} m ceiling: {windows}, {doors}, {fixed items}, exactly where the plan puts them. Finish: {finish line}. {Image 3 is the approved living room: the same materials and palette.} Photographic interior, 24 mm lens, vertical lines straight, natural daylight. No people, no text.
```

Make the first room, show it, **stop for approval**, then estimate and make the rest together. Check each against the room table: window and door count and walls, fixed items, scale. Fix a failed room once with the failed rule first. Show all rooms together and **stop for approval.**

## 4. The walkthrough

| Path | How | When |
|---|---|---|
| Cut per room (default) | `create_video_project` with one shot per room, `inputs.start_frame` the room still, a gentle move (slow dolly in, lateral slide, push-in to the feature), 4 to 6 s, `defaults.aspect_ratio: "16:9"`, `resolution: "480p"` | Reliable, every room exactly as approved |
| Guided walk | `generate_video` on `video/seedance-2.5`, `image_urls` the overview with a drawn path, then the room stills in walking order, `extras.omni_reference_task_type: "reference"`, up to 30 s, split at a doorway beyond that | A continuous walk; see listing-video's guided tour for the path image and prompt |

Moves can be a little bolder than in a real listing (a slow arc of 20 degrees, a rise over the island), because the plan, not a photo, is the truth; never pass through walls or invent a doorway. Shot prompt: "Animate this room exactly as shown. {Move}, slow and steady, for {n} seconds. Keep the walls, windows, doors and furniture exactly as in the frame. No people. Silent."

Estimate, render drafts (`render_video_shots({ id, what: "clips" })`), check each clip against its still, then `what: "finals"` when accepted.

## 5. Assemble and deliver

Offer narration (`voiceover`), captions and overlays (room names and sizes as titles in `motion-graphics`). `assemble_video({ id })` cuts the chosen takes in order and lays the timeline audio; `check_job` gives the cut. Then add the disclosure label: `overlay_images({ video_url, overlays: [{ image_url: "https://media.estateoftheart.app/labels/ai-visualization.png", position: "bottom_left", width_percent: 18 }] })` ("AI visualization"; Hebrew videos use `ai-visualization-he.png`). For the 9:16 version: shots made at 9:16 in the project assemble natively; otherwise `scale_video({ video_url, width: 1080, height: 1920, mode: "crop" })` and check nothing the shot was about falls outside the crop (that shot gets a native 9:16 render in `social-reel`). Deliver the overview, the room stills, the cuts, the room table, and the plan's URL. Say plainly that finishes and furniture are illustrative.

## When something goes wrong

| What happened | What to do |
|---|---|
| A room gains or loses a window or door | Retry that room once with the room table line first; then try Sunburst for it |
| Rooms look unrelated | Add the first approved room as a reference on every room; repeat the finish line exactly |
| The plan is a hand sketch without sizes | Ask for the main dimensions or one known length; scale everything from it |
| The walk invents a doorway | Use the cut-per-room path, or split the walk at a real door |
