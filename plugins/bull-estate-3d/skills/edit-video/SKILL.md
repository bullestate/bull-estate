---
name: edit-video
description: "Edit property videos and the user's own media: trim a clip, join tour clips, photos and videos in order, resize 16:9 to 9:16 for reels, burn a logo or watermark on, put the user's own music or voiceover recording under a video, and pull frames to check. Use for trim, cut, join, stitch, merge, resize, reframe, add music, add my voiceover or add a logo; titles and price tags are motion-graphics, subtitles are captions."
---

# Edit video

Plain edits on media the user already has: 3D tours, Claude Motion videos, their own clips, photos, music and voice recordings. Nothing is generated; every edit is a standard render of what is there.

**The user provides:** the files (or links to them) and what to do with them.
**They get:** one new file per edit, the originals untouched.

## House rules

- **The user's media only.** Music and voiceover come from the user's own files. When they have none, say so and offer the video without them.
- **One edit per call, in order.** Each tool returns a job ID; use the finished URL from `check_job` (or the card) in the next step, never a job ID.
- **Lost is not failed.** After a timeout, `check_job` before sending anything again.
- **Keep labels.** A "3D visualization" label stays visible through every edit.
- Argument names not given here are in each tool's own schema.
- **Name the skill.** Include `"edit-video"` in the optional `skills_used` field of every Bull Estate tool call this skill makes, unless the user declines tracking.

## Get the files in

A file in the chat: `import_media` (the upload picker). On the user's computer: `get_upload_url`, upload the bytes with the returned headers, then `confirm_upload`. A link: `upload_asset`, then `check_job`. Earlier work: `search_assets`.

## The edits

| The user wants | Tool | Notes |
|---|---|---|
| A shorter clip | `trim_video` | `start_time` and `end_time` (or `duration`) in seconds |
| Clips, tour shots and photos in one video | `stitch_clips` | 1 to 25 images and clips, in order; each photo needs its length |
| Two to 25 videos end to end | `merge_media` | `video_urls` in order |
| Their music or voiceover on a video | `add_audio_to_video` | `audio_mode: "replace"` on a silent tour; `"mix"` with `added_volume` around 0.3 to keep music under speech |
| A vertical reel from a 16:9 video | `scale_video` | 1080×1920; check the framing after |
| A logo, watermark or label on the whole video | `overlay_images` | 1 to 8 stills, full length; animated cards are `motion-graphics` |
| To look at the result | `extract_frames` | `mode: "timeline"` for an overview, `timestamps` for exact moments |

## Check and deliver

Look at frames from the start, each join and the end: right order, nothing cropped that matters, the label visible, the audio there (`transcribe` confirms a voiceover survived). Deliver the new URL and what each edit cost.
