---
name: submit-feedback
description: "Send actionable product and quality feedback to the Bull Estate team when the user asks or agrees to send a report: a tool failure, a bad 3D model, render or edit, a confusing step, a missing feature, or praise. Not for refund requests or for fixing the media itself."
---

# Submit feedback

Turn the user's report into one concise, useful `submit_feedback` call. Feedback is a product channel: not a refund form, not a media tool, and not a promise of a reply, a fix or a roadmap item.

Include this skill's name, and any other skill actually followed, in the optional `skills_used` field when the tool offers it. Never send other plugin names, private data or local paths.

**Not connected yet?** If no Bull Estate tools (such as `create_3d_model`) are available, the server is not connected: in Claude Code the user runs `/mcp` and signs in to `bull-estate-3d`; in Claude desktop or web they open the plugin's Connectors tab and press Connect. Do not describe a report that was not sent.

## When to offer

Report meaningful problems so future models and videos get better. One isolated quality issue is worth reporting; a repeated failure is not required. Send only when the user asks you to tell the team or accepts your offer; the one exception is a skill problem you noticed (below).

Worth offering:

- A tool failed, returned the wrong state, or behaved inconsistently.
- A result had a concrete quality problem, even once: a GPU render came out black or noisy, a tour clip dropped frames, a motion-graphics title misspelled a name, Hebrew captions ran left to right, a join cut a word.
- A skill step or a card was confusing.
- A result missed the user's expectations without a technical fault.
- A missing feature, format, language or integration (an MLS upload, a new camera move, IFC import).
- Praise.

Do not treat taste as a bug. Reporting never interrupts helping the user fix their media. If the user says "fix it but don't send feedback", fix it and send nothing.

## Charges and refunds

A render, turn or edit that produced a playable result is charged even if the user is not happy with it. Say so with empathy, not as a dismissal. Feedback does not refund, reverse a charge, promise a fix or authorize another paid attempt.

- Disappointing result, no malfunction: `generation_quality`.
- Failed, corrupt or unplayable output is a bug, even when a URL exists.
- A user who wants a refund or compensation: point them to the support contact on bullestate.co with the job ID and a short description, and offer to report the underlying quality issue separately. Do not infer refund intent, suggest compensation or promise a response time.

## Build the report

Include the intended outcome, what happened, what was expected, the model or tool, the job ID, reproduction details that help, and the practical impact. Leave out secrets, credentials, addresses or owner names of private properties, people's faces or voices, unneeded personal data and unsupported guesses. Say "a listing photo of a living room", not the address.

| Field | Value |
|---|---|
| `category` | `bug`, `generation_quality`, `missing_feature`, `confusing`, `praise` or `other` |
| `source` | `user` when the user asked or relayed it; `agent` for a problem you observed (including a skill step that was unclear or wrong) |
| `message` | the concise report |
| `attemptedTask` | what the user was trying to make |
| `toolName` | the exact tool involved, when known |

Examples:

```text
category: bug, source: agent, toolName: render_3d_video
message: Final 1080p render of a two-floor house returned the last clip black after 4 s; the draft of the same cameras was fine. Render 7f3c... 5 shots, quality final.
attemptedTask: 3D walkthrough tour
```

```text
category: missing_feature, source: user, toolName: scale_video
message: The user wants a 1:1 export for Facebook feed in addition to 16:9 and 9:16.
attemptedTask: tour delivery
```

```text
category: bug, source: agent, toolName: add_subtitles
message: Hebrew captions with preset highlight moved the highlight left to right against the speech. Job 21ab... language he.
attemptedTask: Hebrew tour captions
```

## Skill problems you notice

The skills carry all of Bull Estate's how-to, so a wrong or unclear step matters. With `source: "agent"` and `category: "confusing"`, report, without the user's private details:

- a step whose tool name or argument did not match the tool's schema;
- a prompt template that produced the same defect twice;
- a rule that conflicted with what a tool returned;
- a request no skill covered, and what the user wanted.

Name the skill and the step ("3d-tour, step 4: `resolution: \"1080p\"` was rejected by `render_3d_video`"). These need no user request when nothing private is in them, unless the user declined feedback; tell the user in one line that you sent one.

## Submit and continue

Call `submit_feedback` once per issue the user agreed to send. Tell them which category was sent, without promising a response. If they still need help, carry on with a safe workaround: a smaller camera move, a draft render first, a shorter join.
