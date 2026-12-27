# Reading V8 heap snapshots

Pass the JSON bytes to `incantation.heapsnapshot.Snapshot.parse(data)?`.
The caller can release the input after parsing. The snapshot stores flat node
and reference arrays plus an indexed copy of the encoded string table.

```blood
let snapshot = incantation.heapsnapshot.Snapshot.parse(data)?
for i in 0..snapshot.len() {
    let .Some(node) = snapshot.node(i) else { continue }
    if node.kind == .Object {
        let name = snapshot.name(i) ?? ""
        let references = snapshot.edges(i)
    }
}
```

Indices are zero-based file positions. V8's object ID is available separately
as `node.id`. Self sizes are in bytes. A detachedness value of 2 sets
`node.detached`. Missing detachedness defaults to false. Unrecognized type
names map to `Kind.Other`.

`edges(i)` returns outgoing edges in file order, including weak references.
Both endpoints are node indices. Element and hidden edges carry numeric
labels and set `indexed`. Other labels index the original string table.
Out-of-range lookups return `None` for nodes and names and an empty edge list.
Names decode on demand with U+FFFD for each lone surrogate. Heap contents
can include secrets, including in names.

Malformed or truncated input raises `std.Malformed` with a byte offset.
The reader requires unsigned 64-bit numeric fields and uses 32-bit target
indices. Parsing takes linear time in the file size for a fixed schema.
`storage_bytes()` reports reserved buffer capacity. See the
[benchmark](benchmarks.md) for the generated input.

Verified against Node 22.24.0 and 24.22.3 on Linux x86-64. Chrome and
Electron snapshots remain unverified.

## Retained sizes

```blood
let kept = incantation.heapsnapshot.retention(snapshot)?
let reachable_bytes = kept.retained[0]
```

For a reachable node at index `i`, `kept.retained[i]` counts its own bytes
plus those of every object that would become unreachable if it disappeared.
`kept.dominator[i]` gives the closest other node on every path from root
index 0 to that node. The root and unreachable nodes have no dominator.
Unreachable nodes retain only their own bytes. This can give a lower root
total than memlab, which can include unreachable objects there.

The graph skips weak references, self references and shortcuts from
non-root nodes. It includes shortcuts from the root. The implementation
omits memlab's rule that ignores references from non-page objects into
page objects. The three Node 24 snapshots checked against memlab agreed
on every reachable non-root size. Chrome page behavior remains unverified.

The dominator pass takes O(E log V) time. Summing sizes from leaves to
root takes O(V) time. Total working space is O(V + E). An empty snapshot
or a sum exceeding u64 raises `incantation.graph.Error.InvalidParameters`.

## Who holds an object?

`path(snapshot, index)` returns a shortest chain of retaining edges from
node 0 in root-to-target order. It uses the same references as retention.
Each step has a source index `from` and an `edge`. Read indexed labels as
numbers and decode other labels with `snapshot.string_at(step.edge.label)`.
This lookup returns `None` outside the string table.

The root has an empty path. Unreachable and out-of-range targets return
`None`. For equal distances the predecessor with the lowest V8 ID wins,
then the first edge in file order. Breadth-first search takes O(V + E)
time and O(V) space.

## What grew?

```blood
let kept = incantation.heapsnapshot.retention(after)?
let growth = incantation.heapsnapshot.compare(before, after, kept)
```

Capture both snapshots in the same V8 isolate. IDs identify survivors,
even when file positions change. The comparison ignores size changes on
survivors. It groups added and removed IDs by kind and decoded name,
combining all plain strings under `(string)`. Filter on `kind` to focus
on objects or inspect engine internals.

Each row reports counts, added minus removed self bytes (`self_growth`),
and the bytes retained by new members in the second snapshot (`retained`).
A dominator walk counts nested members of one group only once. Different
groups can retain the same bytes. Rows sort by decreasing retained bytes,
then decreasing additions, ascending name and lowest changed ID.

Pass the retention computed for the second snapshot. The comparison checks
lengths and dominator structure but cannot verify provenance. Empty inputs,
duplicate IDs, invalid forests, overflowing byte totals or signed differences
and less than 10% ID overlap relative to the smaller snapshot return `None`.
The overlap threshold is a heuristic. Heavy churn can reject a valid pair
and independent processes can reuse IDs.

For N total nodes and G groups, expected time is O(N + G log G) and space
is O(N + G), excluding text processing. On a Node 24 Express server that
kept one SessionRecord per request in a Map, snapshots after 200 and 2,200
requests ranked SessionRecord first among objects. The path to a new record
passed through the context variable `sessions` and the Map's `table`.
