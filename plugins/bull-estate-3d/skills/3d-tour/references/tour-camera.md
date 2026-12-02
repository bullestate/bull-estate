# Tour camera

A camera move through the model that a viewer can read: real eye height, real openings, one calm move per shot.

## Rules

- **Eye height 1.6 m** inside; exteriors start higher (8–15 m) and settle lower.
- **Lens 24–35 mm** (`camera.data.lens`, with the default 36 mm sensor). Wider than 24 mm bends the room into a fisheye.
- **One move per shot**, 4–8 s, eased in and out: a slow dolly forward, a lateral slide, a gentle rise, an orbit of at most 40° outside. Cut between rooms; do not chain moves through several rooms in one shot.
- **Through real openings only.** A path enters a room through a door or a glazed opening in the model, never through a wall, a slab, a pergola or furniture.
- **Collision check before rendering.** Sample the path every few frames and keep at least 0.3 m from every surface:

```python
scene = bpy.context.scene
depsgraph = bpy.context.evaluated_depsgraph_get()
from mathutils import Vector
hits = []
for frame in range(scene.frame_start, scene.frame_end + 1, 3):
    scene.frame_set(frame)
    p = cam.matrix_world.translation
    for d in [Vector((1,0,0)), Vector((-1,0,0)), Vector((0,1,0)), Vector((0,-1,0)), Vector((0,0,1)), Vector((0,0,-1))]:
        ok, loc, *_ = scene.ray_cast(depsgraph, p, d, distance=0.3)
        if ok: hits.append((frame, tuple(round(c, 2) for c in loc)))
result = {"too_close": hits[:20]}
```

## Keyframing

`CAM_tour_<n>`: keyframe location at the start and end frames (and the look target with a `TRACK_TO` constraint on an empty `CAM_target_<n>`), Bezier interpolation for ease. 24 fps.

## Storyboard before rendering

Render a still of each shot's first, middle and last frame with Workbench in one operation (`commit: false`, 640×360, about 1 s each) and look at them. A shot that ends on a blank wall, or a target inside a wall, is fixed in the keyframes before any clip renders. A path through a glazed door needs the door open in the model (slide a panel aside), or the camera flies through the glass.

## Rendering the tour

Commit the `CAM_tour_<n>` cameras, then `render_3d_video({ id, quality: "draft" })`. It renders every `CAM_tour_<n>` camera over its keyframes with Blender Cycles on GPUs, joins them into one tour, and shows the user a card with the tour, each clip and what rendered them. Renders are 480p (854×480, 16:9) by default: right for checking the moves, and the fastest. A 45 s draft (32 samples) takes about a minute, and `quality: "final"` uses 128 samples for cleaner frames. For the tour the user will publish, render `quality: "final"` at `resolution: "1080p"` (or `"720p"`), and tell them it takes about 4–5× (or 2×) as long. Poll with `get_3d_model({ id, render_id, wait_seconds: 55 })` when you need the clip URLs.

It costs credits for the GPU time it takes. Price it with `estimate_generation({ operation: "3d_render", params: { quality, resolution, duration_seconds } })`, tell the user, and get a yes before rendering. The estimate is held when the render starts, the finished render charges what it actually used, and a failed render is refunded.

The tour's frames are shared equally across up to 10 GPUs and each shot joins back seamlessly, so the number and length of shots don't change the speed. Cut only where the edit calls for a cut.

For a quick check inside an operation, Workbench renders about 1 s a frame on the session's CPU: a 5 s move at 960×540 takes about 2 minutes. Never render EEVEE clips in the session (40–80 s a frame).
