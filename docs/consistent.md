# Choosing a consistent hash

| Function | Choose it when | Membership changes |
| --- | --- | --- |
| `jump` | Buckets are numbered from zero and you want constant storage. | Append or remove the last bucket only. Zero buckets returns `None`. |
| `rendezvous` | Nodes have different capacities or you need ordered replicas. | Removing a node preserves the relative order of all surviving nodes. |
| `Maglev.get` | A stable pool serves many lookups between rebuilds. | Rebuild with `Maglev.new` after changes. Some keys may move between surviving nodes. |

Use unique u64 IDs and positive finite weights. Invalid or empty pools yield
an empty replica list or `None` from the table constructor. Both algorithms
order nodes by ID so callers can supply them in any order.

Rendezvous returns up to `count` IDs in decreasing score order, breaking ties
by lowest ID. It ranks `-weight / ln(u)` in log space. A single replica takes
a linear scan for already sorted nodes. Unsorted input or multiple replicas
cost O(n log n) per query. Scratch space is O(n).

Maglev uses equal turns, validating weights but giving each node the same
share to within one slot. Choose a prime table size at least as large as
the pool and at most 4,294,967,295. The default size in Envoy, 65,537,
uses about 512 KiB for the retained table (eight bytes per slot). Budget
memory for that table plus O(n) temporary storage when constructing it.
Lookup takes constant time. The permutation and key hashes use Blood's
`std.hash.mix64`, so assignment is specific to this implementation.

References: [Jump consistent hash](https://arxiv.org/abs/1406.2294)
and [Maglev, section 3.4](https://www.usenix.org/conference/nsdi16/technical-sessions/presentation/eisenbud).
