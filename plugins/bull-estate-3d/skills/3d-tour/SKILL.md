---
name: 3d-tour
description: "Render a walkthrough tour of a hosted Blender 3D model of a home on GPUs and finish it into one property video: tour cameras through real doors at eye level, a storyboard check, a draft then a final render, the clips joined, address and price titles, captions, and the user's own music or voiceover. Use for a walkthrough, fly-through, 3D tour video or floor plan to video; building the model itself is 3d-model."
---

# 3D tour

A tour is the model seen through keyframed cameras, rendered with Blender Cycles on GPUs. It shows exactly what the model holds: walls, openings, materials and furniture from the plans. Build and check the model with `3d-model` first.

**The user provides:** a 3D model (or plans to build one), the rooms and order they want to see, the length, the copy for titles (address, price, rooms, agent), and optionally their own music track or voiceover recording.
**They get:** a 16:9 walkthrough labelled "3D visualization", with titles, captions and their audio when asked, plus the individual clips.

## House rules

- **The model is the truth.** A tour goes through real doors and openings, at eye height, and shows nothing the model doesn't hold. Fix the model, not the camera, when a room looks wrong.
- **Storyboard before rendering.** Stills of each shot's first, middle and last frame, looked at, before any GPU time.
- **Price before rendering.** `estimate_generation({ operation: "3d_render", params: { quality, resolution, duration_seconds } })`, say the cost beside `get_credits_balance`, and get a yes. A failed render is refunded.
- **Draft, then final.** A `draft` at 480p checks the moves; the tour to publish renders `final` at 1080p (or 720p) only after the user approves the draft.
- **Lost is not failed.** The render card follows the job; poll with `get_3d_model({ id, render_id, wait_seconds: 55 })` only when you need the clips.
- **Label it.** "3D visualization" stays on the finished video.
- **Name the skill.** Include `"3d-tour"` (and `3d-tour/references/<file>.md` for each reference you read) in the optional `skills_used` field of every Bull Estate tool call this skill makes, unless the user declines tracking.

## 1. Plan the shots

From the user's order of rooms, one shot per room or view, 4 to 8 s each, one move per shot (dolly forward, lateral slide, gentle rise, a short orbit outside). A 30 s tour is about five shots. Write the list before any code: shot, room, move, length.

## 2. Cameras and storyboard

Read `references/tour-camera.md`. In one `run_3d_python` commit: add `CAM_tour_<n>` cameras with a `TRACK_TO` target each, keyframed at 24 fps, and end the code with a collision check and a storyboard render (first, middle and last frame of each shot, Workbench, 640×360). Look at the sheet the reply attaches; fix paths that clip a wall, end on a blank wall or pass through glass, in the next commit.

## 3. Draft render

`render_3d_video({ id, quality: "draft" })` renders every `CAM_tour_<n>` camera in order and joins them into one tour. The card shows the tour and each clip. Ask the user to watch it and say what to change: a move, a room, the order, a length.

## 4. Final render

After a yes on the draft and its price: `render_3d_video({ id, quality: "final", resolution: "1080p" })`. The result lists the whole tour and each clip with its URL and asset ID.

## 5. Finish the video

In this order, each step on the previous step's result:

| Step | Tool | Notes |
|---|---|---|
| Join or reorder | `stitch_clips` | Only when the user wants a different order or extra clips (their photos, a Claude Motion intro); otherwise use the whole tour |
| Titles and cards | `generate_motion_graphics` | Address title, room labels, price and specs, agent lower third, end card: the `motion-graphics` skill |
| Audio | `add_audio_to_video` | The user's own music (`audio_mode: "replace"` for a silent tour) or voiceover recording; music under voice with `audio_mode: "mix"` and `added_volume` around 0.3 |
| Captions | `add_subtitles` | Only when there is speech: the `captions` skill |
| Vertical cut | `scale_video` | A 9:16 version for reels, after the 16:9 is approved |

Check the finished video with `extract_frames` at the first second, each cut and the last frame: titles exact, label visible, nothing over a face or the label.

## 6. Deliver

The finished video's URL, the clips, the label used, what each step cost, and what you could not check.

## When something goes wrong

| What happened | What to do |
|---|---|
| A camera passes through a wall or glass | Fix the keyframes or open the door in the model; storyboard again before rendering |
| A room looks empty or wrong | Fix the model in `3d-model`, commit, then render again |
| The render failed | It was refunded. Report it with `submit-feedback` on the user's word; render again on their yes |
| The user wants it photoreal or staged with AI | Say this plugin renders the model as built in Blender and makes no AI images or video; offer better materials and lighting in the model instead |
