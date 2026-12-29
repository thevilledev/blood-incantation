# Plan for polygon overlay

Union, intersection and difference are proposed operations. There is no
overlay API yet. Two pieces need independent tests first. The splitter
must give every crossing a single identity, and the ring builder must
recover shells and holes from the split edges.

## Input and result

Use the [projected polygon layout](polygons.md) for both operands and the
result. Treat each operand as the area covered by any of its polygons.
Overlaps within one operand count once. Shells and holes may use either
winding and may repeat the closing vertex. Require simple input rings
with disjoint holes strictly inside their shell. Reject invalid topology
during splitting and nesting checks. Leave repair to the caller.

Return the closure of the selected two-dimensional regions. An
intersection confined to a shared edge or vertex returns no polygons.
For example, adjacent unit squares sharing an edge have union area two,
empty intersection and a difference equal to the first square. For an
empty result, both offset arrays contain only zero.

## 1. Split every segment at all contacts

1. Remove repeated closing vertices and consecutive duplicates. Assign
   each directed edge an operand, polygon, ring and source edge ID.
   Normalize the direction so that polygon material lies to the left.
2. Find candidate pairs using closed edge boxes and the [R-tree](rtree.md).
   Visit each unordered pair once, including pairs in the same operand.
   Permit adjacent edges in one ring to meet at their common endpoint.
3. Use exact orientation signs to classify contacts. Reuse an endpoint
   for a T-junction and split both edges at both ends of a collinear
   overlap wherever those endpoints lie in their interiors. For a proper
   crossing, retain an exact rational parameter on each edge. The rounded
   crossing returned by [segment_intersection](../pkg/geometry/segments.blood)
   can differ between pairs at a multiway crossing.
4. Compare rational coordinates and parameters with exact cross products.
   Use one node ID for each distinct point, including crossings discovered
   on unrelated pairs. Sort and deduplicate events on every edge, split
   between consecutive events and combine coincident fragments into one
   edge carrying the signed multiplicity for each operand. Never merge
   nodes by proximity.

**Acceptance.** Each source edge is covered from parameter zero to one
without gaps or duplicate intervals. No fragment contains an interior
node or crosses another fragment. Exercise reversed overlaps, several
segments at one point, nearly parallel edges, signed zeros, large offsets
and distinct intersections closer than one floating-point step. Compare
small cases with exact rational arithmetic in a test harness.

## 2. Recover faces and rings

Create two directed half-edges for each fragment. At each node sort the
outgoing directions by half-plane and exact cross-product sign. To walk
the face on the left, take the clockwise predecessor of the incoming
edge's twin. Record every boundary cycle, including clockwise cycles.
Use exact containment to attach disconnected boundary cycles to their
surrounding faces. A hole and an island in it need separate cycles.

Start the unbounded face at coverage counts (0, 0). Crossing from right
to left adds the edge's signed multiplicities. Verify that every route
to a face gives the same nonnegative counts. A positive count means
the face is covered by that operand.

**Acceptance.** Every half-edge belongs to one closed walk. Reconstruct
one operand from its covered faces and compare its area and point
classification with the original. Include disconnected squares, an
island inside a hole, polygons touching at a single corner, shared edges
with opposite directions and coincident polygons.

## 3. Select faces and publish the result

| Operation | Keep the face when |
|---|---|
| Union | A or B covers it |
| Intersection | Both A and B cover it |
| Difference A minus B | A covers it and B does not |

Keep edges separating selected and unselected faces, oriented with the
selected face on the left. Walk around selected sectors at a vertex to
keep point-touching shells separate. Assign clockwise holes to their
smallest enclosing counter-clockwise shell. Rotate each open ring to its
lexicographically first vertex and sort holes and polygons by their
vertex sequences for reproducible output.

Round each node once for export. Check the coordinate range, distinct
nodes, ring orientation, edge contacts and nesting again after rounding.
Report an unrepresentable result if rounding changes topology or the
result cannot meet the shell and hole contract. Never silently drop a
thin region. Keep these checks in the pure Blood kernel.

Add count and fill calls to the bindings only after these tests pass.
Use checked `u64` offsets in vertices and rings. Validate all capacities
and both offset arrays before writing any result. Exercise malformed
offsets, overflow and undersized buffers with unchanged sentinels.

**Acceptance.** Compare against Shapely on valid fixtures using area and
coverage away from boundaries. Verify the union and intersection areas
sum to the two input areas, and that difference plus intersection
recovers the first area. Reverse ring winding, change starting vertices
and reorder polygons. Swap operands for union and intersection, and
test both orders independently for difference.
