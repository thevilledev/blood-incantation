# Projected polygons and point joins

Use `incantation.geometry.locate_polygon(vertices, rings, queries)` to
classify a batch against a single polygon. The result is one `Location`
per query in input order. A point on the shell or a hole edge is
`.Boundary`. A point strictly inside a hole is `.Outside`. All remaining
points inside the shell are `.Inside`. Choose `.Inside` for strict
containment or include `.Boundary` for coverage.

## Coordinates and offsets

- Project vertices and queries into the same Cartesian coordinate system.
  Both are flat `f64` sequences of alternating x and y. Coordinates must
  be zero or have magnitude between 1e-90 and 1e90, inclusive.
- `rings` contains `u64` offsets measured in vertices. For example, a
  four-vertex shell and a triangular hole use `[0, 4, 7]`.
- For several polygons, `polygons` contains `u64` offsets measured in rings.
  Append a second four-vertex shell to that example and use
  `rings = [0, 4, 7, 11]` and `polygons = [0, 2, 3]`.
- Each offset array starts at zero, increases strictly and ends at the total
  count. For an empty collection both arrays contain just zero.
- Each polygon starts with its shell. Any remaining rings are holes.
  Rings can be open or explicitly closed and can run in either direction.
  Count the repeated closing vertex in offsets if present.

The kernels validate the offsets, coordinates and presence of at least
three non-collinear vertices per ring. Supply simple rings with disjoint
holes strictly inside each shell. The kernels do not check for crossings,
overlapping holes or invalid nesting. Separate polygons may overlap,
share edges or be identical.

For repeated queries on a known polygon ID, `geometry.Polygons.from_xy`
checks and copies the input once. Use `data.locate(id, point)` for scalar
queries and `data.shell(id)` for the exterior vertices.

## All matching polygon IDs

Use `incantation.spatial_join` for a batch of points against many polygons.

1. Call `count(vertices, rings, polygons, queries)` for the number of matches
   for each query. Invalid input returns `.None`.
2. Build `offsets` starting at zero by adding each count to the previous
   offset. Check for overflow and allocate at least the final offset in
   each of two output buffers, `ids` of type `u64` and `labels` of type `i8`.
3. Call `fill(vertices, rings, polygons, queries, offsets, mut ids, mut labels)`.
   It checks all offset differences and capacities before writing. Failure
   returns `false` and leaves both buffers untouched.
4. For point `i`, use the slice `offsets[i]..offsets[i + 1]` of each output.
   It contains ascending zero-based polygon IDs and matching codes of 1 for
   boundary or 2 for inside. A point shared by multiple polygons yields a row
   for every covering polygon. An unmatched point gives an empty slice.

Each call builds a temporary [packed R-tree](rtree.md) over the shell bounds.
Only polygons whose closed boxes contain the query point receive the exact
ring tests. The fill pass rechecks the count for every query to avoid staging
a second copy of all matches. See the [exhaustive comparison](../pkg/spatial_join/join_tests.blood)
for a working example.

## Repeated joins

Allocate boxes and links using `incantation.rtree.packed_size`. Call
`incantation.spatial_join.packed_build` once with the same fanout.
Keep the vertices, ring offsets, polygon offsets, boxes and links
unchanged. Pass these five buffers and a fresh batch of points to
`packed_query`. The result owns offsets, polygon IDs and labels. Only
candidate rings are read during a query.

For area operations see [polygon overlay](polygon-overlay.md).
