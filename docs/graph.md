# Graph algorithms

Use Blood's [graph package](https://github.com/anomalyco/blood/tree/v0.0.25/pkg/graph)
for traversal, Dijkstra, A*, Bellman–Ford, topological sorting and strongly connected
components. Build its compressed sparse row (CSR) graph once and reuse it for queries.
Add both dependencies when constructing graphs directly in your application.

```sh
blood pkg add graph
blood pkg add https://github.com/thevilledev/blood-incantation.git \
  --branch main --path pkg/graph --name incantation.graph
```

```blood
test "flow and cut" {
    let a = graph.NodeId.new(0)?
    let b = graph.NodeId.new(1)?
    let edges: Vec<(graph.NodeId, graph.NodeId, u64)> = [(a, b, 7)]
    let g = graph.CsrDiGraph.from_weighted_edges(2, edges.view_of())?
    let cut = incantation.graph.max_flow(g, 0, 1)?
    assert cut.value == 7
    assert cut.source_side[0] && !cut.source_side[1]
}
```

Node IDs run from zero to the vertex count minus one. Scores follow this order.
Here V counts vertices and E counts edges.

| Function | Input and output | Time | Extra space |
| --- | --- | --- | --- |
| `pagerank(g, damping, tolerance, limit)` | Directed, unweighted. Uniform teleport and dangling mass. Check `converged` when the iteration limit matters. | O(V + E) per iteration | O(V) |
| `personalized_pagerank(g, seeds, damping, tolerance, limit)` | Directed, finite nonnegative f64 weights. Supply (vertex ID, weight) pairs with positive total weight. Duplicate seeds add together. Zero-weight rows restart at the seeds. Stops on total L1 change from a uniform start. | O(V + E) per iteration | O(V) |
| `transitive_reduction(g)` | DAG. Returns sorted unique pairs preserving reachability. With K retained edges and W = ⌈V/64⌉ words per row. | O((V + K)W + E log(E + 1)) | O(VW + E) |
| `critical_path(g, durations)` | DAG. One u64 duration per vertex. Returns earliest and latest starts, project length and a critical path. | O(V + E) | O(V) |
| `dominators(g, root)` | Directed. Each entry holds the closest strict dominator. `None` at the root marks the tree root. Any other `None` means unreachable. Out-of-range roots and vertex counts above 2³² − 1 fail with `InvalidParameters`. | Lengauer–Tarjan with path compression, O(V + E log V) | O(V + E) |
| `betweenness(g)` | Directed, unweighted Brandes scores, unnormalized and excluding endpoints. Parallel arcs count separately. | O(V(V + E)) | O(V) |
| `floyd_warshall(g)` | Directed i64 costs. Query `get(a, b)` for the cost or `.None` for unreachable or invalid vertices. | O(V³) | O(V²) |
| `minimum_spanning_forest(g)` | Undirected i64 weights. Returns selected edges across every component. | O(V + E log E) | O(V + E) |
| `leiden(g, resolution, seed)` | Undirected f64 weights. Returns connected communities numbered by first appearance, their count and resolution-adjusted modularity. | O(V + E) per full sweep plus revisited neighborhoods | O(V + E) |
| `max_flow(g, source, sink)` | Directed u64 capacities. Returns the maximum flow value and source side of a minimum cut. | O(V²E) for Dinic plus graph setup | O(V + E) |
| `min_cost_flow(g, source, sink, limit)` | Directed `CostArc` edges with u64 capacity and i64 unit cost. Returns value, total cost and flows in CSR edge order. | O(V(V + E)) setup for negative costs, then O(V + E log(E + 1)) per shortest path | O(V + E) |

Use finite damping in [0, 1) and a finite nonnegative absolute L1 tolerance.
Betweenness uses floating-point path counts and reports overflow if a count becomes
nonfinite. Floyd–Warshall reports negative cycles and fails on signed addition
overflow. Reserve it for graphs whose dense distance matrix fits in memory.
For max flow, terminals must be distinct valid vertices and total flow must fit
in u64. Reverse and parallel arcs retain separate capacities.

Leiden requires finite nonnegative weights and resolution, with twice the total
weight representable as f64. Zero-weight edges are ignored. With no positive
edges, each vertex stands alone and modularity is zero. Use resolution 1 for
standard modularity. Higher values favor smaller groups. The search shuffles
vertices, chooses the highest gain during refinement and ignores gains up to
1e-14 in normalized edge units. It keeps the best of 32 seeded starts up to
128 vertices and uses one start for larger graphs. It is a heuristic.

Both DAG routines ignore edge weights and propagate `graph.Error.Cycle`.
Reduction needs about V²/8 bytes for reachability (1.25 GB at 100,000 vertices),
rounded up to whole 64-bit words per row. The matrix spans 128 MiB column
stripes and returns `CapacityExceeded` above 16,777,216 rows. Parallel edges
collapse to one pair.

Scheduling assumes unlimited parallelism. Subtract earliest from latest to get
slack. The path starts at the lowest-ID critical source and follows the lowest-ID
successor that keeps it critical through to a sink. An empty graph has length
zero and an empty path. A duration count mismatch returns `InvalidParameters`
and a finish time above u64 returns `std.Overflow`.

For minimum-cost flow, pass `std.u64.MAX` for the cheapest maximum flow.
If the network cannot carry the limit, the result contains the amount sent.
Bellman–Ford rejects any negative cycle with spare capacity, even in a
disconnected component. Prices, path costs, augmentation costs and the
running total must fit i64. Each Dijkstra search sends the full available
bottleneck up to the remaining limit. Large capacities can still be slow
when many augmentations are needed.
