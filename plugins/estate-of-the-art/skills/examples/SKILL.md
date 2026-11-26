---
name: examples
description: "Search the Estate of the Art examples catalog of finished real-estate pieces (staging before/after, twilight exteriors, plan-to-walkthrough, Hebrew presenter tours, 9:16 reels) and reuse one's exact prompt, model, settings and Characters on the user's own property. Use for 'show me examples', 'what can it do', 'make it like this one', or to start from a proven prompt."
---

# Examples

Every example is a finished piece with its inputs (the before photo or the plan), the result, the exact prompt, the model and settings, and the Characters used. Reusing one starts the user from something that already worked: its structure and settings stay, their media and facts go in.

**The user provides:** what they want to make or see, optionally a use case, room, style, language or model.
**They get:** a short list of matching examples to look at, and on their pick, a reusable prompt and settings adapted to their property, handed to the skill that makes it.

## House rules

- **Look before loading.** `search_examples` lists; `get_example` loads one in full, only the one the user picked or the one that clearly fits.
- **Reuse the craft, not the property.** Never use an example's photos, address, price, agent or facts as the user's. Stock Characters from an example may be reused when the user wants that presenter.
- **The making skill's rules apply.** A reused prompt still goes through that skill's approvals, estimate, fidelity and disclosure steps. Showing examples starts no paid work.
- **Read the model first.** Before the first use of the example's model, `get_model_params({ model })`; its current limits win over the example's settings.
- Argument names not given here are in each tool's own schema.

## 1. Search

`search_examples({ query, output_type, tags, model_id, limit })`:

| Input | Use |
|---|---|
| `query` | the user's goal in plain words: "virtual staging empty living room Scandinavian", "Hebrew presenter tour apartment", "twilight pool exterior" |
| `output_type` | `video`, `image` or `audio`, when the user's result is one kind |
| `tags` | filters every result must have, from the table below |
| `model_id` | only when the user chose a model ("only Wan examples") |
| `limit` | 6 for a shortlist; `cursor` from the last result for more with the same filters |

| Tag family | Values |
|---|---|
| Use case | `listing-video`, `virtual-staging`, `floorplan-to-video`, `render-to-film`, `presenter-video`, `voiceover`, `social-reel`, `twilight-luxury`, `captions`, `motion-graphics` |
| Room | `exterior`, `living`, `kitchen`, `dining`, `bedroom`, `bathroom`, `balcony`, `pool`, `view`, `plan` |
| Style | `modern`, `scandinavian`, `japandi`, `luxury`, `mid-century`, `coastal`, `mediterranean`, `industrial`, `blue-hour`, `golden-hour` |
| Language | `en`, `he`, and others in the catalog |

The examples card shows each result's before and after. With no card, list three to six: title, what it shows, the model, and why it fits, in one line each.

## 2. Pick and load

The user picks one, or one fits the request clearly: `get_example({ id_or_slug })`. It returns:

- `inputs`: what went in (before photo, plan, renders) and their roles;
- `prompt`: the exact prompt or prompts, per step;
- `model` and `settings` (ratio, duration, resolution, extras);
- `character_ids` of stock Characters used, if any;
- `result`: the finished media and its length.

## 3. Adapt

Keep the example's structure, camera move, style sentences, model and settings. Replace:

| From the example | With |
|---|---|
| Room names and sizes | The user's rooms, from their photos or plan |
| Furniture and finish lists | The user's chosen style, or the example's if they want that look |
| Facts, prices, address, agent | The user's, word for word, or left out |
| Characters | The user's chosen presenter, or the example's stock Character if they want it |
| Reference tokens | Renumbered for the user's inputs, in the model's own syntax (`@Image1` for Seedance, `Image 1` for Wan and image models) |
| Duration and ratio | The user's delivery, within the model's limits |

Show the adapted prompt and settings next to the example's and say in a line what changed. Then hand over to the making skill with them: a staging example goes to `virtual-staging`, a tour to `listing-video`, and so on. That skill's first step (`search_examples`) is then already done.

Example of an adaptation (virtual staging):

```text
Example: "Image 1 is a real photo of an empty living room, about 5 by 4 metres. Virtually stage it in Japandi style: a low oatmeal sofa, a slatted oak bench, a round low table, a jute rug..."
Adapted: "Image 1 is a real photo of an empty living room, about 6 by 3.5 metres. Virtually stage it in Japandi style: a low oatmeal sofa against the long wall, a slatted oak bench under the window, a round low table, a jute rug..."
Changed: the room size and placement for the user's narrower room; style, model and settings kept.
```

## 4. When nothing fits

Say so in one line, name the closest example and what differs, and go to the making skill without one. Do not stretch an example of a different use case to fit (a render-to-film prompt on real listing photos breaks the fidelity rules).

## Browsing without a project

"What can you do?" or "show me examples": one search per main use case with `limit: 2` (listing tour, staging before/after, plan to walkthrough, twilight exterior, presenter tour, reel), shown together. Offer to make the user's own version of whichever they like, and ask what they have (photos, a plan, renders).

## When something goes wrong

| What happened | What to do |
|---|---|
| An example's model is no longer listed | Say so; offer the closest current model and read its `get_model_params` before adapting |
| The example's settings exceed the model's current limits | Use the current limits; say what changed |
| The user wants the example's exact result | Explain examples are references; their own media makes a new piece |
| Search returns nothing | Broaden: drop tags, keep the use case |
