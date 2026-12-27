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
| `betweenness(g)` | Directed, unweighted Brandes scores, unnormalized and excluding endpoints. Parallel arcs count separately. | O(V(V + E)) | O(V) |
| `floyd_warshall(g)` | Directed i64 costs. Query `get(a, b)` for the cost or `.None` for unreachable or invalid vertices. | O(V³) | O(V²) |
| `minimum_spanning_forest(g)` | Undirected i64 weights. Returns selected edges across every component. | O(V + E log E) | O(V + E) |
| `max_flow(g, source, sink)` | Directed u64 capacities. Returns the maximum flow value and source side of a minimum cut. | O(V²E) for Dinic plus graph setup | O(V + E) |

Use finite damping in [0, 1) and a finite nonnegative absolute L1 tolerance.
Betweenness uses floating-point path counts and reports overflow if a count becomes
nonfinite. Floyd–Warshall reports negative cycles and fails on signed addition
overflow. Reserve it for graphs whose dense distance matrix fits in memory.
For max flow, terminals must be distinct valid vertices and total flow must fit
in u64. Reverse and parallel arcs retain separate capacities.
