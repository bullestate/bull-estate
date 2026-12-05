---
name: get-started
description: "Onboard a new or unsure Bull Estate user and get them to a finished, narrated property video in a few messages: ask what they have, explain in two lines, then make a 15-second first video from their photos or renders, or from a property made up for them when they have nothing. Use for a first conversation, 'what can you do', 'show me', 'try it', a demo, or 'make me a video' with nothing or with fewer than 6 photos and no format named; a full tour or a named format goes to its focused skill."
---

# Get started: a finished video fast

The first conversation ends with a video the user can play, not with questions. Ask once, explain briefly, use defaults for everything else, and hold one approval for the whole first video. Brand kit, presenters, captions and longer cuts come after the first video, as offers.

## House rules

- **The user's language.** Every reply, question and update is in the language the user writes in. Prompts to models may stay in English.
- **Read the model first.** Call `get_model_params({ model })` before the first use of each model in the conversation; it wins over this page.
- **Real stays real.** In photos of a real property never change structure, walls, windows, doors, floors, fixtures or the view. Only what the user asked for changes.
- **Disclose.** Altered or generated media carries a label, on by default (California AB 723 and most MLS rules). A made-up property is never presented as a real listing.
- **One approval for the first video.** One message shows the whole plan and its price; one yes runs it. In Review mode the clip's card also waits for Generate, and pressing it is the user's.
- **Lost is not failed.** After a timeout, `check_job` before sending anything again. Give tools finished URLs, never job ids.

## 1. Ask once

If the opening message already says what they have (photos attached, a listing link, a plan, "I have nothing"), skip to step 2. Otherwise, one short message, no tool calls:

> Bull Estate turns listing photos, renders or a floor plan into a narrated property video, with staging, 3D tours, presenters and reels when you want them. Your first video is free. What do you have?
> 1. Photos of a property (3 to 9 is plenty)
> 2. Renders of a project, or a floor plan
> 3. Nothing yet: I'll make up a property so you can see what it looks like

Ask nothing else now: no address, brand, voice, presenter or length. If they write in a language, that is the language.

## 2. The first video

| | Default |
|---|---|
| Length and shape | 15 seconds, 16:9 (9:16 when they say reel, TikTok or Instagram) |
| Video | `video/seedance-2.0-mini`, 720p, one generation with 3 to 5 shots cut inside it, silent (`generate_audio: false`). The first video in a workspace is free with this model, and it is the only video model before a first credit purchase |
| Narration | `speech/gemini-3.8-flash-tts`, its default voice, any language, `extras.style` "warm, calm". About 25 words in English, 20 in Hebrew: nothing in the first second, done by 14 s |
| Music | `music/elevenlabs-music-v2.5`, 15 s, instrumental, a calm bed, ducked under the voice |
| Label | Real photos: `ai-enhanced.png`. Renders, a plan or a made-up property: `artists-impression.png`. Hebrew: the `-he` versions |

**Their photos (or renders).** Get them in (`import_media` opens the upload card; local files and links as in `bull-estate`). Pick the 3 to 5 strongest in walking order: an exterior or the hero room first, the best view or exterior last. Skip blurry, dark or duplicate photos and ones with people or licence plates; say which. Photos that look like different homes: ask which home this is before anything else. Ask the address or name and one or two highlights only if the narration needs them; otherwise narrate what the photos show.

**A floor plan only.** The real plan tour is `continuous-tour`: a measured Blender model (free to build and view) and a camera route, then paid renders. Say so in one line, offer to start it, and build the model with them; its first video is not free-in-a-minute. If they want something to watch now, offer option 3 as a concept, clearly not their layout.

**Nothing (make it up).** At most one question: what kind of property and where ("a modern villa near the sea", "a city apartment"). With no answer, pick one. Read `get_model_params({ model: "image/seedream-5.5" })` and make four stills at 1.5K in the video's shape, one call each: the exterior at golden hour, the living room, the kitchen, the best view or the main bedroom. Same architecture, materials and light in every prompt, so they read as one home. Show them with `show_media`, one item each, about 4 credits a still.

## 3. One message, one yes

Show, in one message: the shots in order (which photo or still, and the move), the narration script, the voice and music in a line, the label, and the price: `estimate_generation` for the clip (it says when the first video is free) plus about 5 credits of narration and 8 of music, beside `get_credits_balance`. For a made-up property, the four stills come first: their price goes in this message, and the yes makes the stills; the video's yes is "go" after the user sees them. **Stop until the user says go.**

## 4. Make it

1. `create_video_project` with `name`, `property` (whatever is known: `address`, `property_type`, `highlights`, `language`), `target_duration_s: 15`, `defaults: { model: "video/seedance-2.0-mini", aspect_ratio: "16:9", resolution: "720p", clip_muted: true }` and one shot: `{ id: "s1", description: "First video", durationS: 15, prompt, inputs: { image_refs: [<URLs in shot order>], start_frame: null } }`.
2. Send these together:
   - `generate_video({ model: "video/seedance-2.0-mini", prompt, image_urls, duration: "15", resolution: "720p", aspect_ratio: "16:9", extras: { generate_audio: false }, film_shot: { film_id, shot_id: "s1" } })`
   - `generate_music({ model: "music/elevenlabs-music-v2.5", prompt, music_length_ms: 15000, force_instrumental: true, film_track: { film_id, kind: "music", label: "Music", start: 0, volume: 0.6, fade_out: 2, duck: true } })`
3. The narration waits for the clip (step 5). The music finishes in seconds; the clip takes a few minutes. In Review, say one card waits for Generate. Either way, say the clip takes a few minutes and end the turn instead of polling; when the user is back, `check_job` once and finish.

Sequence prompt (one block per shot, 3 to 5 seconds each, a different move per shot). Every move stays inside the image: a push-in, a slight drift or a small arc. A slide, pan or rise past the edge makes the model invent what lies beyond it.

```text
@Image1, @Image2 and @Image3 are {real photos of a home | renders of one project}: every wall, window, door, floor, fixture and view stays exactly as shown in each.
[0s-5s] Opening on @Image1: {framing}, slow push-in at eye level.
[5s-10s] Cut to @Image2: {framing}, slight drift right, staying inside the frame.
[10s-15s] Cut to @Image3: {framing}, slow push-in toward the view.
Vertical lines stay vertical. No people, no text, no new rooms or openings. Silent clip.
```

## 5. Finish and deliver

When the clip is done: `extract_frames({ video_url, mode: "timeline" })` and compare each shot with its image (a changed window, wall or view, a room that grew, bent verticals, a person or text). A shot that drifted is named in the delivery; a redo needs the user's word. Then the narration: the approved lines in the order the shots actually play (the model sometimes reorders or retimes them), `generate_speech({ model: "speech/gemini-3.8-flash-tts", text, extras: { style }, film_track: { film_id, label: "Narration", start: 1 } })`; when `check_job` has it, `assemble_video({ id })`, `check_job` for the cut, and the label: `overlay_images({ video_url, overlays: [{ image_url: "https://media.estateoftheart.app/labels/<label>", position: "top_left", width_percent: 12 }] })` (`top_right` for Hebrew).

Deliver the video URL, the original photos' URLs, what is AI-made, and the credits left. A made-up property: say it is a concept, not a real home, and keep its label.

Then offer **one** next step that fits what they have:

| They have | Offer |
|---|---|
| Listing photos | The full tour: one clip per photo at 1080p, 30 to 60 s, with a 9:16 cut (`listing-video`) |
| Empty rooms | Staging before/after (`virtual-staging`) |
| Renders | A launch film (`render-to-film`) or a scripted ad (`property-film`) |
| A plan | The measured 3D tour (`continuous-tour`) |
| A made-up property | Their own listing: upload its photos |

Mention once that their brand (name, phone, logo, colours) goes on titles and the end card (`motion-graphics`), and that the voice can be a presenter on camera or their own (`characters`). Longer and 1080p videos need credits; when a tool says the balance is short, relay its message as given (it carries the link) and stop.

## When something goes wrong

| What happened | What to do |
|---|---|
| The free first video was already used | `estimate_generation` shows the price (about 120 credits for 15 s at 480p on a never-paid account). Say it and ask; never switch model or length silently |
| Not enough credits for the stills or narration | Nothing started. Relay the message; make the video without that part only on the user's word |
| The shots play in another order or length | The narration follows what is on screen; a redo of the clip needs the user's word |
| The narration runs past 14 s | Cut a line and record it again (about 4 credits); never speed up the voice |
| The clip plays as one long move instead of cutting | Fewer shots, at least 4 s each, every block starting "Cut to"; a redo needs the user's word |
| Two photos merge into one invented room | Those photos don't share a place: keep one, or cut them apart in the full `listing-video` |
| A response is lost | `get_video_project` or `check_job`; send nothing again until known |
