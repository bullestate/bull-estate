# ChatGPT and Codex

This plugin works the same way in ChatGPT and Codex, on the same Bull Estate account. These notes cover what differs there.

## Media the user gives you

The user's photos, plans, videos and audio reach Bull Estate by one of four routes. Choose by where the file is:

1. **A file pasted, attached or generated in this ChatGPT conversation:** call `import_chatgpt_media` once per file, with the native file in `media_file`. Use the Bull Estate URL it returns in every later call. A PDF plan set comes back as one image asset per page.
2. **A local file Codex can read** (an image, video, audio file or PDF): call `get_upload_url`, send the file's bytes to the returned `uploadUrl` with an HTTP PUT and the returned headers (an Azure upload needs `x-ms-blob-type: BlockBlob`), then call `confirm_upload` with the returned asset ID.
3. **The user still has to pick a file from their device:** `import_media` opens the upload card. Never use it for a file already in the conversation or one Codex can read.
4. **A public link to a media file or a listing page's photo links:** use the link as it is, or save the media to the user's library with `upload_asset`, then `check_job`.

Never use `get_upload_url` for a ChatGPT attachment: ChatGPT cannot reach the upload host, while Bull Estate imports the native file itself. Never give `upload_asset` a local path, a private attachment URL or a temporary ChatGPT URL. `import_chatgpt_media`, `import_media` and `upload_asset` finish the upload themselves; call `confirm_upload` only after your own PUT.

## Tools and jobs

- Use only the Bull Estate tools the app exposes, and do not search again for one that is missing.
- In ChatGPT the media card follows image and video jobs. Call `check_job` only when a next step needs the finished URL, the user asks for status, or nothing on screen follows the job.
- Use `estimate_generation` before a batch, as the skills say, and give the total; never offer to sell credits in the chat. When credits run out, give the link the tool returns.

## Cards

- **Video approval:** in Review mode a video call shows a card and nothing renders until the user presses Generate on it. Say how many cards to expect, then stop. Never ask for approval in chat as well.
- **Video project card:** a video project shows as a card with its shots, takes and timeline. The user can make storyboards and clips, choose takes and export from the card's buttons.
- **3D viewer:** `show_3d_model` opens the interactive model in a card the user can orbit. Show it once at the end of an edit round, not after every step.
