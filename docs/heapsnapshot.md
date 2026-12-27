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
