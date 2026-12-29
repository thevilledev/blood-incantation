# Packed Hilbert R-tree

Use `incantation.rtree` for repeated searches over a static set of Cartesian
rectangles. Each input row gets its zero-based `u64` ID, including duplicate
rectangles. Coordinates must be finite, with each minimum at most its maximum.
Boxes are closed. A point, a shared edge or a shared corner counts as an
intersection. Project geographic data before indexing it.

`Tree.build(items, node_size)` accepts a slice of `Rect` and owns the index.
`Tree.intersecting` returns the matching IDs in ascending order.
`Tree.visit_intersecting` allows an early exit in unspecified order.
`Tree.nearest(x, y, k)` returns at most `k` neighbors by squared point-to-box
distance, breaking ties by ID. A point inside a box has distance zero.

## Caller-owned arrays

For an index stored by another application, keep the input count, node size
and two arrays. The [caps-free consumer](../apps/rtree_consumer/consumer_tests.blood)
demonstrates the public API and checks the layout independently.

1. Choose a node size of at least two. Start with 16. Call
   `packed_size(count, node_size)` and allocate exactly `size.boxes` elements
   of type `f64` and `size.links` elements of type `u64`. Both lengths are
   zero for an empty tree. Invalid sizes or overflow give `.None`.
2. Call `packed_build(items, node_size, mut boxes, mut links)`, passing flat
   rows of `min_x, min_y, max_x, max_y`. A malformed row or incorrect buffer
   length returns `false` and leaves both outputs unchanged. After success
   the tree contains its own copy of all rectangles.
3. When loading arrays, call `packed_valid(count, node_size, boxes, links)`
   once before use. This linear check verifies lengths, the leaf ID
   permutation, finite ordered bounds, child offsets, exact parent bounds and
   subtree minimum IDs. The leaf data defines the index. To verify it against
   a particular data source, compare each leaf with its original input row.
4. Keep both buffers unchanged. For each `Rect` query, use
   `packed_count(count, boxes, links, query)` to size the output, then
   `packed_intersecting(count, boxes, links, query, mut ids)` to write the
   matching IDs in ascending order. Both return `.Some(number_of_hits)`,
   including zero for an empty result. Invalid queries or insufficient space
   give `.None` with no writes. Extra output slots stay unchanged.
5. To find the closest rectangles to a point, call
   `packed_nearest(count, boxes, links, x, y, k)`. The result contains
   `min(k, count)` neighbors ordered by squared distance to the closed
   rectangle, then original row ID. Inside and boundary points have
   distance zero. Empty trees and zero k give an empty vector. Nonfinite
   queries return `.None`. Squared distances may overflow to infinity.

The query routines traverse only candidate subtrees. They rely on prior
construction or validation. Box matches are candidates for polygon searches.
Classify each candidate against the actual polygon to decide containment.

## Layout

Leaves occupy the first `count` nodes in Hilbert order. Each successive
level groups consecutive children, up to `node_size` at a time. The root
is the last node of a nonempty tree. For `m = boxes.len() / 4` nodes,

- `boxes[4*i .. 4*i + 4]` stores node `i`'s bounds in input column order.
- `links[i]` stores the original row ID for a leaf or the smallest ID in an
  internal node's subtree.
- For each internal node `i`, let `j = m + 2*(i - count)`. Its children are
  nodes `links[j] .. links[j+1]`, excluding the upper endpoint.

The storage cost is `4*m` doubles and `m + 2*(m - count)` unsigned integers.

## Benchmark

Run `blood build bench.main -o bench` and `./bench rtree`. The table shows
medians from five runs on macOS arm64, Apple M1 Pro, Blood 0.0.25 and
Clang 18.1.8. The benchmark uses uniform boxes of width and height 100 in a
100,000-unit square, fanout 16 and 256 different 1,000 × 1,000 windows.
Build excludes input generation and caller buffer allocation. Index bytes
count just the two retained arrays. Count and fill are mean times per query
in each run. Fill includes its own capacity check and sorting. The hit count
covers all 256 windows.

| Rows | Index bytes | Build ms | Validate ms | Count µs | Fill µs | Hits |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 10,000 | 437,464 | 1.41 | 0.040 | 0.268 | 0.464 | 308 |
| 100,000 | 4,373,464 | 16.13 | 0.379 | 0.590 | 1.157 | 3,060 |
| 1,000,000 | 43,733,464 | 216.08 | 4.050 | 2.071 | 3.778 | 30,993 |
