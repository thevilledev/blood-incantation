# KD-tree point searches

`incantation.kdtree` indexes finite row-major coordinates in any positive
dimension. Duplicate positions retain separate zero-based input IDs. Empty
inputs are valid. Choose the owning `Tree.build(points, dim)` or store the
index in caller-owned buffers. Both paths use the same search and clustering
implementation.

## Build and validate arrays

1. Call `packed_size(n, dim)` for the exact element counts. Allocate
   `size.points` doubles and `size.links` unsigned 64-bit integers. A zero
   dimension or a size that overflows the byte count gives `.None`.
2. Call `packed_build(items, dim, mut points, mut links)`. The input has
   `n * dim` elements. Incorrect lengths or nonfinite coordinates return
   `false` and leave both outputs unchanged. The tree owns no references to
   the source rows.
3. For copied or loaded arrays, run `packed_valid(dim, points, links)` once
   before querying. This checks finite coordinates, the permutation of row
   IDs, leaf markers, split axes and both sides of every partition. Keep both
   arrays unchanged between calls.

The point buffer stores the coordinates in tree order. The first `n` links
map those rows to their original IDs. For each range `[lo, hi)` of more
than 16 rows, the median `mid = lo + (hi - lo) / 2` stores a point on the
split plane. Its axis is `links[n + mid]`. Rows before and after the median
are on or below and on or above that plane, respectively. The two child
ranges omit the median. Leaf rows carry the sentinel axis `dim`. The tree
uses no child pointers, and the empty tree has two empty buffers.

## Query and cluster

Queries require exactly `dim` finite coordinates. Both nearest and radius
queries return original IDs and **squared** Euclidean distances, ordered
by distance and then ID. Extreme distances can square to infinity or zero.
Both methods check capacities before writing either output and return
`.Some(number_of_hits)` or `.None` on error.

- `packed_nearest(dim, points, links, query, k, mut ids, mut distances)`
  writes `min(k, n)` hits. Zero gives no hits.
- `packed_count(dim, points, links, query, radius)` counts hits without
  storing them. Pass the same query to
  `packed_within(dim, points, links, query, radius, mut ids, mut distances)`
  to fill the arrays. Radii are finite, nonnegative, **unsquared** and
  inclusive. Radius zero includes each duplicate of the query.
- `packed_dbscan(dim, points, links, radius, min_points)` reuses this
  index. Its result has one label per original row. Noise gets `.None`,
  clusters get zero-based labels in seed order, and a shared border point
  belongs to the first cluster that reaches it. The positive minimum
  neighborhood size counts the seed itself.
