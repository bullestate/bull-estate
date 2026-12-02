---
name: property-film
description: "Turn whatever raw material exists for one property (renders, real photos, phone or WhatsApp pictures, plans, brochures, a project page) into a short edited film with a script: understand what is being sold, ask the user and research the property online, write a short coherent script, then make Seedance 2.5 sequences with several cuts each, with narration and music or music only. Use for a property or project film from mixed materials, a story-driven marketing film, or 'make a film about this property' when the material is not only listing photos, not only renders and not a floor plan tour."
---

# Property film from raw material

The film starts from understanding, not from the files. First work out what the property is and what is being sold, then write a short script, then shoot it as a few Seedance 2.5 sequences of 10 to 30 seconds. Each sequence has several shots with cuts inside one generation, so the light, the look and the pacing stay continuous. The sequences are cut together with narration and music, or music alone.

**The user provides:** any mix of renders, real photos, phone pictures, plans, brochures, links or a project name; a few answers about the property.
**They get:** an approved property brief and script, then a 45 to 90 second 16:9 film (a 9:16 version on request) with narration and music or music only, labelled.

**Not this skill:** only real listing photos and a room-by-room tour is `listing-video`; only renders and a classic launch film is `render-to-film`; a floor plan that should become a walkthrough is `continuous-tour`.

## House rules

- **Read the model first.** Call `get_model_params({ model })` before the first use of each model in the conversation. It wins over this page.
- **Real stays real, renders stay as designed.** Never change structure, facade, floor count, windows, views or fixed fixtures of what a photo or render shows. A shot shows only what its source image shows.
- **Facts come from the user.** Facts found online enter the script only after the user confirms them. Prices, dates, sizes and amenities are never invented.
- **Disclose.** Any render in the film: "Artist's impression" label. Photos only: "AI-enhanced". On by default; off only when the user asks.
- **Script before pictures, stills before video.** Nothing is generated before the brief and script are approved, and no video before its frames are approved.
- **Price before spending, one approval per batch, no extra takes.** `estimate_generation` for each batch beside `get_credits_balance`; in Review say how many approvals wait and stop; a redo needs the user's word.
- **Lost is not failed.** After a timeout, `check_job` before sending anything again. Give tools finished URLs, never job ids.

## Models

| | Model | What to know |
|---|---|---|
| Recommended | `video/seedance-2.5` | Up to 30 s and up to 30 reference images per clip, several shots with cuts in one take. 480p draft, then 1080p with `extras.draft_job_id` |
| Lower cost | `video/seedance-2.5-flash` | Same prompts, 720p at most, no drafts |
| Alternative | `video/wan-3.0` | On request or when Seedance refuses a sequence. Tokens `Image 1` |
| Missing frames | `image/gpt-image-2.5-sunburst` | A dusk version, a ratio extension of sky or ground, lifestyle people on the user's yes |

## 1. Collect and sort the material

1. Get everything into the library (`import_media`, `get_upload_url` and `confirm_upload`, `upload_asset` for links; PDFs come back as pages). Tag `property:<slug>` and `original`.
2. Look at every image with `load_image`. Sort each by **kind** (render, professional photo, phone photo, plan, brochure page, map) and by **place** (aerial, facade, entrance, lobby, amenity, living, kitchen, bedroom, bathroom, balcony, view, street, neighbourhood). Name a place only from what the image shows.
3. Decide **what the property is**: a single apartment, a house or villa, a new development, a renovation or urban-renewal project, commercial space, land. Note the state each image shows (existing, under construction, finished design). A real photo of the old building and a render of the new one are two states of the property, never one shot.
4. Set aside images that are blurry, duplicates, have watermarks or text, or show people's faces, licence plates or personal items; say which and why.

## 2. Ask the user

One bundled message, only what the material did not answer:

- Where is it (address or neighbourhood, city) and what is its name?
- Who sells it (developer, agency, private) and at what stage (off-plan, under construction, ready, for rent)?
- Who is the film for (buyers, investors, tenants) and where will it run?
- Language, length (45, 60 or 90 s) and shape (16:9, also 9:16).
- **Sound: narration and music, or music only?** For narration: a stock narrator, a presenter or their own voice (`characters`).
- Facts to say or show: price, sizes, unit mix, amenities, completion date, contact.

## 3. Research the property

When the client has web search, search the project name, the address and the developer. Look for the project page, news, the neighbourhood (transport, schools, parks, sea, centres) and what the developer is known for. Gather facts with their source links. Use the web only for facts: images found online are not used as references or frames unless the user says they own them.

Show the findings as a short list with sources, marked "to confirm". Only what the user confirms goes into the script. Without web search, say so and rely on the user's answers.

## 4. The property brief and the script

One message for approval:

- **Brief:** what the property is, who it is for, the one feeling the film should leave, the confirmed facts, and a table of the usable material by place and kind.
- **Script:** a one-line logline, then 3 to 5 sequences. Each sequence: its purpose in the story, its length (10 to 30 s), its shots (2 to 5, at least 4 s each) with the source image of each shot, and either its narration lines or its on-screen titles.

| Typical story (60 s) | Sequence | Material |
|---|---|---|
| Place | 10 to 15 s | Neighbourhood, street, aerial, facade |
| The building or the home | 10 to 15 s | Facade, entrance, lobby, garden |
| Life inside | 15 to 20 s | Living, kitchen, bedroom, balcony |
| The promise | 10 to 15 s | The view, a dusk hero, the strongest image |
| Close | 4 to 6 s | Hero shot, then the end card from `motion-graphics` |

Narration is short: about 2.5 words a second in English, about 2 in Hebrew, and silence on the first and last shots. Music only: the story is carried by the order of the shots and by 3 to 5 short titles. Group shots into one sequence when they share a place or a time of day; a change of place or state (old to new, day to night) is a cut between sequences.

**Stop until the brief and script are approved.**

## 5. Frames

Every shot opens on an approved image. Use the user's own image for the shot whenever one exists. Make a new frame only where the script needs one and the user agrees (a dusk version of a render, a sky extended for 16:9, people in a lifestyle shot): `generate_image` on Sunburst with the source as reference, "change nothing else", and the "Artist's impression" label applies.

**Realism pass on renders** (when the user wants renders to look photographed): one Sunburst edit per frame at the film's ratio, about 7 credits each: "Turn it into a real photograph of the same scene, shot on a full-frame cinema camera with a {24/35}mm lens: {the light}, physically real materials ({the materials}), gentle depth of field, subtle film grain, true-to-life colour", keep the people already there and add none, then "Preserve exactly:" every building, floor, opening, fixture and piece of furniture by name, and where the ratio changes "extend only sky, ground, floor or ceiling". Compare each result with its render side by side: floor count, facade grid, openings, furniture; a wider or tighter framing is fine, an invented floor or opening is not.

Show new frames one by one with `show_media`, **stop for approval.**

## 6. Plan the sequences, estimate, render

Read `get_model_params({ model: "video/seedance-2.5" })`. One `create_video_project` with `property`, `brief` (the approved brief and script, the narration lines included), `target_duration_s`, `defaults: { model: "video/seedance-2.5", aspect_ratio: "16:9", resolution: "480p", clip_muted: true }` and **one shot per sequence**: `durationS` the sequence length, `inputs.image_refs` the shot frames in shot order (at most 12) and `inputs.start_frame: null`. Keep the narrator out of `character_ids` and leave `narration` empty on these shots: the project turns narration into spoken lines and voice references for the clip, and a cast member can appear on camera. The narration goes on the timeline in step 8.

Render each sequence with `generate_video` (`image_urls` the frames in order, `duration`, `aspect_ratio: "16:9"`, `resolution: "480p"`, `extras: { generate_audio: false, omni_reference_task_type: "reference" }`, `film_shot: { film_id, shot_id }`), which saves the take to its sequence. `render_video_shots` would first make storyboards and spoken lines that this film does not use.

**Cost.** Seedance 2.5 at 480p is about 18.5 credits a second, and 1080p about five times that. A 45-second film needs about 760 credits of drafts and about 4,000 more for 1080p finals. Say this with the script, before any frame is made.

Sequence prompt:

```text
@Image1, @Image2 and @Image3 are real images of {property}: every building, wall, window, material and view stays exactly as shown in each.
Format: {n} seconds, 16:9, {k} shots with hard cuts.
[0s-6s] Opening on @Image1: {framing}, {one slow move}.
[6s-12s] Cut to @Image2: {new size or angle}, {one slow move}.
[12s-18s] Cut to @Image3: {new size or angle}, {one slow move}.
Look: the light and colour of the images, {time of day}. Calm, premium pacing.
Each shot shows only what its image shows: no new rooms, floors, towers, openings or views. No people unless already in the image. No text, logos or watermarks.
Silent clip: no music, no speech, no sound effects.
```

Change size or angle at every cut. Moves stay small: a slow push-in, a lateral slide, a pedestal rise, a short orbit under 20 degrees on a render. Never move through a door or around a corner into space no image shows.

Show the project view with the sequence list, `estimate_generation` for the drafts and the balance. **Stop until approved.** Then render the sequences as above; in Review each one waits for its approval card.

## 7. Check, finals

Check every draft with `extract_frames({ video_url, mode: "timeline" })` beside its images: the cuts fall where planned, each shot matches its image, nothing grew (a floor, a window, a room), verticals stay straight, no faces, text or flicker. A sequence that played as one shot instead of cutting gets fewer shots and plainer "Cut to" blocks. Report weak sequences and propose one focused fix; redo only on the user's word. Accepted drafts: estimate, then `render_video_shots({ id, what: "finals" })`.

## 8. Sound, cut, deliver

- **Narration and music:** narration first (`voiceover`) from the approved lines, placed at each sequence; then music (`music`) at the film's length with `duck: true`.
- **Music only:** music (`music`) at the film's length, with its hits on the cuts between sequences; titles from `motion-graphics` carry the facts.

Titles, location card and end card from `motion-graphics`; `assemble_video({ id })`, `check_job` for the cut. Then the label with `overlay_images` (`artists-impression.png` when any render is in the film, otherwise `ai-enhanced.png`; Hebrew uses the `-he` versions), bottom left at 18% width. 9:16: `scale_video` with `mode: "crop"` and check nothing a shot was about is lost; such a sequence gets a native 9:16 render in `social-reel`. Captions last (`captions`).

Deliver the film URLs, the approved script, the sources of the facts, which frames were generated, and any weaker sequence.

## When something goes wrong

| What happened | What to do |
|---|---|
| The sequence ignores the cuts and plays one long move | Fewer shots, at least 5 s each, each block starts with "Cut to" and names its image |
| Two images merge into one invented space | Those images do not share a place: split them into two sequences |
| A render's building changes floors or facade | Smaller move, shorter shot; end that shot on its own render |
| An old photo and a new render in one sequence | Split by state; the change becomes a cut, a time-lapse or a before/after title |
| Seedance refuses a sequence | Report it; offer `video/wan-3.0` for that sequence on the user's yes |
| A fact cannot be confirmed | Leave it out of the script |
