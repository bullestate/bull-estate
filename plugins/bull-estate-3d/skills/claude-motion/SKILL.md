---
name: claude-motion
description: "Import a Claude Motion video into the user's Bull Estate library, then trim it, caption it, join it with a 3D tour, add titles or put their music under it. Use when the user sends or links a Claude Motion MP4, or asks to save, edit or reuse a video they made in Claude Motion."
---

# Claude Motion videos

Claude Motion hands over a finished MP4 as a short-lived download link and, separately, a download token. `import-claude-motion-from-url` saves it to the user's Bull Estate library at once; from there every editing tool can use it.

Include `"claude-motion"` in the optional `skills_used` field of every Bull Estate tool call this skill makes, unless the user declines tracking.

## Import

| Input | Value |
|---|---|
| `url` | the download link exactly as given (on `*.claudeusercontent.com`); it expires within minutes, so import first |
| `download_token` | the token exactly as given, when there is one; never read one out of the URL, never show it to the user or store it |
| `title` | a short name for the video |
| `claude_design_project_id` | the Motion project's stable id when given: a re-send then updates the earlier import instead of adding a copy |

The result has the video's `asset_id` and URL. An expired link: ask the user to send the video from Claude Motion again.

## Then

- An intro before a 3D tour, or several videos in a row: `stitch_clips` or `merge_media` (`edit-video`).
- Titles, a lower third or an end card over it: `motion-graphics`.
- Captions for its speech: `captions`.
- The user's own music or voiceover under it: `add_audio_to_video` (`edit-video`).
