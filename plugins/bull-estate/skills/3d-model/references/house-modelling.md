# Modelling a house from plans

Build coarse to fine and never polish past a failed check: shell, openings, levels and stair, roof, materials, furniture.

## Coordinates

Plan origin at the footprint's bottom-left outer corner, X along the long side, Y into the plan, Z up, metres. Floor `f` sits at its level from the sections. Put each floor's objects in a collection (`GF`, `FF`, `ROOF`, `SITE`): collections reach the viewer as toggles, so the user can lift the roof or hide a floor.

Keep the floor's top surface 5 mm below the walls' bottom (slab top at −0.005 on the ground floor). Coplanar faces flicker in renders, and in a plan cut the floor then hides the interior walls.

## Walls with openings

Build each wall as a box along its line, then cut openings with an exact boolean and apply it. One helper, defined at the top of each operation that needs it:

```python
import bpy, math

def material(name, rgb, rough=0.8):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (*rgb, 1)
    m.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = rough
    m.diffuse_color = (*rgb, 1)  # what Workbench previews and the viewport show
    return m

def box(name, x0, y0, x1, y1, z0, z1, mat, collection):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
    o = bpy.context.object
    o.name, o.scale = name, (abs(x1 - x0), abs(y1 - y0), abs(z1 - z0))
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(mat)
    for c in o.users_collection: c.objects.unlink(o)
    collection.objects.link(o)
    return o

def cut(wall, x0, y0, x1, y1, z0, z1):
    """An opening through `wall`: the cutter box is a little thicker than the wall."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
    cutter = bpy.context.object
    cutter.scale = (abs(x1 - x0) or 0.6, abs(y1 - y0) or 0.6, z1 - z0)
    mod = wall.modifiers.new("cut", "BOOLEAN"); mod.operation, mod.object, mod.solver = "DIFFERENCE", cutter, "EXACT"
    bpy.context.view_layer.objects.active = wall
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.data.objects.remove(cutter)
```

Collections: `bpy.data.collections.get("GF") or bpy.data.collections.new("GF")`, linked once to `scene.collection`.

Opening heights come from the elevations: a window's sill (u.k.) and head; doors from the floor to about 2.10–2.25 m; sliding doors full height to the head. Add a thin dark frame (`OPEN_`) inside each opening and a glass pane (low roughness, alpha) set back 5 cm.

## Slabs, levels, stair, voids

- A slab per floor, 0.25 m thick, under the floor level, cut where the plan shows a void or the stairwell.
- The stair: risers = level difference / riser height from the plan (usually 16–18 cm); treads as boxes along the run; a stringer and a simple rail (balustrade bars of 2 cm every 12 cm, or a solid glass plane).
- A double-height space: no slab above it on the upper floor, a railing along the gallery edge.

## The roof

- Pitch in % is rise over run: 35% over a 5.2 m half-span rises 1.82 m. Check the ridge level against the sections: eaves level + rise should match the printed ridge.
- A gable roof: two sloped planes (or a mesh from four vertices each) with 0.15–0.25 m thickness (`Solidify`), overhanging the walls by the plan's eave depth (often 0.4–0.6 m), the gable walls closed up to the roof line.
- Roof tiles: a terracotta material is enough for previews; exposed rafter tails as small boxes along the eaves if the renders show them.

## Materials from the renders

Base colour and roughness only, named for reuse:

| Element | Typical value |
|---|---|
| Plaster walls | warm off-white (0.90, 0.88, 0.83), rough 0.9 |
| Terracotta tiles | (0.62, 0.33, 0.22), rough 0.7 |
| Window frames | dark grey (0.12, 0.12, 0.13), rough 0.4 |
| Wooden shutters, pergola | warm brown (0.42, 0.28, 0.17), rough 0.7 |
| Limestone floor | (0.80, 0.76, 0.68), rough 0.6 |
| Natural stone site walls | (0.66, 0.60, 0.50), rough 0.95 |
| Glass | (0.8, 0.9, 1.0), roughness 0.05, alpha 0.2 |

Match the renders' colours by eye from the image; never copy a render into a texture.

## Furniture and site

Simple blocks at true sizes give scale and help video models recognise rooms: sofa 2.2 × 0.9 × 0.8 m, dining table 2.0 × 0.9 × 0.76 m with chairs, bed 1.6 × 2.0 × 0.5 m, kitchen run 0.6 m deep and 0.9 m high, island 1.0 m deep. Site: ground plane, lot walls at their height, a few tree blocks or cones, parking pad.

## Each commit

One floor's shell, or one floor's openings, or the roof, per commit, with a one-line `summary`. After each: the top-down check from `reading-plans.md` and one eye-level preview.
