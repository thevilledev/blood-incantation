# Bounded rays and moving meshes

Build the hierarchy with `incantation.bvh.bvh_build`. Use the returned node
count to trim `boxes` to six doubles per node and `links` to two unsigned
32-bit integers per node. Retain the original faces and the `order` array.
Call `bvh_valid` on a hierarchy read from storage before using it.

## First hits

`bvh_ray_cast_batch` returns the same rows as individual casts in input order.
For at least 8,192 rays and 4,096 nodes, `ray_schedule` groups likely nearby
queries by a Morton key. The approximate contact point affects only execution
order. It cannot discard a ray or select a face. An empty permutation means
to use the original order. Sorting uses about eight bytes per ray plus 1 MiB.
The tree and its serialization stay unchanged.

## Repeated first hits

For small changes to a batch on a fixed mesh, call
`bvh_prepare_rays(verts, faces, boxes, links, order, origins, dirs, radius, spread, mut plan)`.
Allocate `RAY_PLAN_WIDTH` doubles per ray (currently 248 bytes). Supply
nonnegative margins in the original units of the vectors. Each component of
an origin may vary by `radius`, each direction component by `spread`.

Pass that opaque buffer unchanged to
`bvh_ray_cast_prepared_batch(verts, faces, boxes, links, order, origins, dirs, plan, mut out)`.
Use the same number of rays. The plan holds candidate triangles, and each
call recomputes intersections with the current rays. Interval bounds on
the slabs and projected edges exclude impossible hits. Excess candidates,
ambiguous ties and rays leaving the prepared region use ordinary traversal.
The four output fields and tie order match `bvh_ray_cast_batch`.

Preparation costs several ordinary queries. Use it when the cost can be
spread over many calls. Rebuild the plan after any change to the mesh
or hierarchy, including a refit. Never load a plan from untrusted storage.

## Occlusion

`bvh_occluded(verts, faces, boxes, links, order, o, d, t_min, t_max, mut todo)`
returns as soon as a triangle intersects the closed interval of the ray
`o + t*d`. It uses the two-sided triangle test from `bvh_ray_cast`.
Reuse a `Vec<u32>` as scratch across rays. A zero direction always misses.

Use finite `t_min >= 0` and `t_max >= t_min`. Positive infinity is a valid
upper bound. Invalid intervals miss. With `d = target - origin`, the interval
from zero through one tests a whole segment. A positive lower bound skips
the starting surface. For unit directions the bounds are ordinary distances.

`bvh_occluded_batch` accepts flat origin and direction triples and one
lower and upper bound per ray. It writes one byte per ray, 1 for a hit and
0 for a miss.

## Refit

`bvh_refit(verts, faces, links, order, mut boxes)` recalculates bounds
after vertex motion in linear time. Keep the vertex numbering, faces,
links and order unchanged. The output may reuse the old box buffer or
use a new one of the same length. Invalid topology, lengths or nonfinite
coordinates return `false` before any writes.

Recompute pseudonormals with `mesh_normals` before querying signed distances
on the new mesh. If a large deformation makes the boxes overlap heavily,
a new build can reduce traversal costs.
