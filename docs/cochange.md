# Files that change together

Assign each path an ID in `0..items` and pass one list of IDs per commit.
The caller supplies the history. The model stores only observed IDs and pairs.

```blood
let model = incantation.cochange.Model.new(4)
assert model.add([0, 1, 2])
assert model.add([0, 2])
let .Some(rows) = model.related([0], 1) else { assert false; return }
assert rows[0].item == 2
assert rows[0].score == 1.5
assert rows[0].together == 2
```

`add` ignores repeats within a commit. It returns false without updating
the model if an ID is out of range, the group has fewer than 2 or more than
30 distinct IDs, or the accepted group count would overflow. Each pair in a
group of k distinct items gains 1/(k − 1), so each file contributes one unit
of evidence across its neighbors.

`related(seeds, limit)` excludes the seeds and sums scores across distinct
seeds. Each seed-item pair contributes its raw commit count to `together`.
A commit containing two seeds and a candidate adds two to that candidate's
count. Results sort by descending score, then ascending ID. Empty seeds or a
zero limit give an empty list. Invalid seed IDs or count overflow give `None`.

`edges(minimum)` returns each observed pair meeting the inclusive score
threshold once, sorted by endpoints with the smaller ID first. For Leiden
clustering, convert endpoints to graph node IDs after checking they fit
in u32, and build a weighted undirected graph.
