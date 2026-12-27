# Immutable radix tree

Use `incantation.iradix` when older versions of a byte-keyed map need
to stay readable. Each update returns a new snapshot. Any snapshot can be
the starting point for another branch.

```sh
blood pkg add https://github.com/thevilledev/blood-incantation.git \
  --branch main --path pkg/iradix --name incantation.iradix
```

```blood
test "keep yesterday's routes" {
    let tree: incantation.iradix.Tree<u64> = incantation.iradix.Tree.new()
    let empty = incantation.iradix.Snapshot.empty()
    let yesterday = tree.insert(empty, "/api/", 1)
    let today = tree.insert(yesterday, "/api/users/", 2)
    assert tree.longest_prefix(yesterday, "/api/users/7") is .Some(a) && a.1 == 1
    assert tree.longest_prefix(today, "/api/users/7") is .Some(b) && b.1 == 2
}
```

- Use a snapshot only with its originating tree. It holds an arena index, with no tree identity check.
- `len` counts keys in the snapshot. `get` and `longest_prefix` return copied values. The latter includes the matched byte length.
- `walk_prefix` visits keys and values in unsigned byte order. Return false to stop. An empty prefix selects every key.
- `remove` deletes one exact key. `remove_prefix` drops a subtree even when the prefix ends partway through a compressed edge. Empty keys are valid.

The arena stores full keys once per insertion. Nodes refer to slices by
index and depth. Updates copy the path and the sorted child lists along it,
sharing other subtrees. With a fixed 256-byte alphabet, lookup and update
take O(key length + 1) amortized time. Copying a snapshot takes O(1).
Writes require exclusive access to the arena. Dropping a snapshot leaves
its nodes allocated until the tree is dropped. For a long-lived mutable
map needing only the latest version, use Blood's [RadixMap](https://github.com/anomalyco/blood/tree/v0.0.25/pkg/trie).

Test cases use [Go immutable radix v2.1.0](https://github.com/hashicorp/go-immutable-radix/tree/v2.1.0)
as a reference for byte ordering, path splits, prefix deletion and branching.
