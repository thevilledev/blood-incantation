# FAISS-style vector search

`incantation.faiss` runs in memory on one CPU thread with Blood 0.0.25 and
`caps: []`. Install just this package and commit the consumer's lockfile.

```sh
blood pkg add https://github.com/thevilledev/blood-incantation.git \
  --branch main --path pkg/faiss --name incantation.faiss
```

```blood
test "search two lists" {
    let rows: Vec<Vec<f32>> = [[1.0, 2.0], [2.0, 3.0], [9.0, 8.0], [8.0, 7.0]]
    let .Some(index) = incantation.faiss.Ivf.train(rows, 2, .Flat, 12) else { assert false; return }
    for row in rows { assert index.add(row) is .Some(_) }
    let .Some(hits) = index.search([8.5, 8.0], 2, 1) else { assert false; return }
    assert hits[0].id == 2 && hits[0].score == 0.25
}
```

## Choosing an index

- `Flat.new(dim, .L2)` or `Flat.new(dim, .InnerProduct)` scans all rows
  with `search(query, k)`. Lower squared Euclidean distance or higher raw
  inner product wins. Normalize both inputs yourself for cosine similarity.
- `Ivf.train(samples, nlist, .Flat, iterations)` creates IVF-Flat.
  `search(query, k, nprobe)` visits the nearest `nprobe` coarse centers
  and scores their lists exactly. Probe all lists for exact L2 results.
- Pass `.Pq { parts: 8, centroids: 64 }` instead of `.Flat` to store one byte
  per part plus the ID. IVF-PQ learns a shared codebook for each equal-width
  block of the residual (row minus assigned center). Search sums table
  lookups for squared distances between the query residual and stored
  codewords. Scores remain approximate even with every list probed.
  The index discards original rows. Keep them separately for reranking.

Both IVF modes support squared L2 only. Training creates an empty index.
Use representative samples in a fixed order. The first row seeds each fit,
then the farthest remaining distance determines the next seed. Lloyd updates
stop at stable assignments or the iteration limit. Empty clusters retain
their centers. Equal distances favor earlier seeds or lower center indices.
Repeated samples can yield unused lists. Training copies rows into f64
workspace and scans all training rows against all centers per iteration.

## Contract

Both constructors, `add(row)` and `search` return `Option`. Invalid inputs
return `.None`. All rows and queries must be finite `Vec<f32>` of the same
positive dimension. Scores use f64. Training requires nonempty samples,
positive iterations, `1 <= nlist <= samples.len()` and, for PQ, a positive
part count dividing the dimension and `1..=min(256, samples.len())` centroids.
Use `1..=nlist` probes.

Successful adds assign consecutive u64 IDs starting at zero. Rejected adds
preserve `len()`. Search returns up to `k` hits sorted best first, breaking
score ties by ascending ID. Zero k or empty candidate lists give an empty
result. There is no deletion, persistence, GPU execution or FAISS binary
format support.

## Benchmark

Run `blood build bench.main -o bench` then `./bench faiss`. The suite uses
10,000 synthetic uniform 16D rows, 100 held-out queries, the first 2,560 rows
for training, 32 lists, 12 iterations and 8 parts with 64 words each.
Recall counts overlap with Flat L2 across 1,000 expected IDs. Latencies
are medians of five runs on Linux x86-64, Intel Xeon, Clang 17.

| Index | Probes | Recall@10 | p50 µs | p95 µs |
| --- | ---: | ---: | ---: | ---: |
| Flat | all | 1.000 | 135.59 | 150.66 |
| IVF-Flat | 1 | 0.332 | 5.83 | 7.01 |
| IVF-Flat | 4 | 0.699 | 18.94 | 20.81 |
| IVF-Flat | 16 | 0.994 | 70.90 | 79.18 |
| IVF-Flat | 32 | 1.000 | 137.88 | 152.63 |
| IVF-PQ | 1 | 0.324 | 5.38 | 6.18 |
| IVF-PQ | 4 | 0.623 | 16.52 | 17.61 |
| IVF-PQ | 16 | 0.758 | 60.76 | 67.51 |
| IVF-PQ | 32 | 0.758 | 117.79 | 131.83 |

Flat uses 640,000 payload bytes with implicit IDs. `Ivf.payload_bytes()`
counts f32 data or byte codes, u64 IDs and f64 centers and codebooks.
IVF-Flat used 724,096 bytes and IVF-PQ 172,288. These figures exclude
container headers, spare capacity, allocator overhead and scratch space.

For comparison, FAISS CPU 1.10.0 on the same rows with one thread and
12 training iterations gave recall 0.349/0.745/0.987/1.000 for IndexIVFFlat
and 0.344/0.649/0.769/0.772 for IndexIVFPQ at the same probe counts.
FAISS uses its own initialization and packs eight 6-bit codes into six bytes.
