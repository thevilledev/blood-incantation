# blood-incantation

Search, indexing and graph algorithms in [Blood](https://github.com/anomalyco/blood) 0.0.25.
Each library is a separate pure Blood package with `caps: []`.

| Package | Use it for |
| --- | --- |
| [aho_corasick](pkg/aho_corasick) | Find every matching pattern ID across byte chunks |
| [bm25](docs/bm25.md) | Rank tokenized documents with compact BM25 postings and combine rankings with reciprocal rank fusion |
| [bpe](pkg/bpe) | Encode, count and decode ordinary text with caller-supplied byte-pair vocabularies and Cl100k or O200k splitting |
| [chunk](pkg/chunk) | Split byte streams into content-defined chunks for deduplication with FastCDC 2020 level 2 |
| [cochange](docs/cochange.md) | Rank files that change together and export weighted pairs for clustering |
| [cochange CLI](docs/cochange-cli.md) | Find related files, check staged changes and score predictions. The app uses native code through Blood’s Git package and needs the workspace FFI grants. |
| [consistent](docs/consistent.md) | Assign keys to shards with jump, weighted rendezvous replicas or Maglev |
| [ddsketch](pkg/ddsketch) | Merge weighted signed quantiles with relative error bounds and explicit low-magnitude collapse |
| [deflate](pkg/deflate) | Compress and decompress RFC 1951 raw DEFLATE and RFC 1950 zlib streams with SIMD match comparison, dynamic Huffman encoding and reusable scratch buffers |
| [distance](pkg/distance) | Unicode Levenshtein with a cutoff, Jaro–Winkler, indel distance and ranked fuzzy ratios preserving case and punctuation |
| [erasure](pkg/erasure) | Encode and repair Reed–Solomon shards with SIMD (up to 256 shards). Store a checksum per shard to identify corruption. |
| [faiss](docs/faiss.md) | Search dense vectors with exact L2 or inner product, IVF-Flat or compressed residual IVF-PQ |
| [fft](pkg/fft) | Transform real or complex signals of any positive length with reusable double-precision plans and compute linear convolution. |
| [geometry](pkg/geometry) | Classify planar turns and ring containment, compute convex hulls and signed areas, and simplify polylines |
| [heapsnapshot](docs/heapsnapshot.md) | Read V8 heap snapshots, compute dominators and retained sizes, trace retaining paths and compare growth |
| [interval](pkg/interval) | Insert, delete and query half-open intervals |
| [iradix](docs/iradix.md) | Branch immutable radix snapshots and scan byte prefixes in order |
| [kdtree](pkg/kdtree) | Find exact nearest and radius neighbors and cluster points with DBSCAN |
| [lexicon](pkg/lexicon) | Split unspaced text with caller-supplied word frequencies and use the spans for [BM25 search](apps/bench/lexicon.blood) |
| [linalg](pkg/linalg) | Solve dense systems with LU or Cholesky and fit least squares with pivoted QR. Jacobi symmetric eigenvalues, thin SVD and PCA for up to a few hundred columns |
| [linebreak](pkg/linebreak) | Find Unicode 18 line breaks and wrap text greedily or by minimizing squared slack |
| [hyphen](docs/hyphen.md) | Find discretionary breaks inside words with Liang patterns and explicit exceptions |
| [matching](pkg/matching) | Find a maximum bipartite matching and minimum vertex cover or minimize rectangular assignment cost. Use large finite penalties for forbidden pairs. Check for selected penalties and loss of precision at extreme cost ranges. |
| [natural](pkg/natural) | Sort names by ASCII digit value and Unicode code point, breaking ties by fewer leading zeros |
| [normalize](pkg/normalize) | Normalize and check Unicode 18.0.0 text in NFC, NFD, NFKC and NFKD |
| [phonetic](pkg/phonetic) | Match English names with American Soundex, jellyfish 1.3.0 Metaphone (TH → 0) and full NYSIIS. Only A–Z survive uppercasing. Use [translit](pkg/translit) first for accents. |
| [ptx](docs/ptx.md) | Generate packed f32 projection and single-token transformer PTX |
| [qr](pkg/qr) | Encode Model 2 QR codes at all four correction levels. [Terminal example](docs/qr.md) |
| [rtree](pkg/rtree) | Search static closed rectangles for intersections and nearest boxes with a packed Hilbert R-tree |
| [sample](pkg/sample) | Draw weighted choices, uniform subsets, reservoirs and exponential, gamma, Poisson and binomial variates. Seeded streams differ from NumPy and are unsuitable for secrets. |
| [language](pkg/language) | Detect 70 languages with ISO 639-3 codes and whatlang 0.18.0 confidence. Use at least 50 letters when possible. Only the first 8 KiB count. |
| [segment](pkg/segment) | Find Unicode 18 word and sentence boundaries and visit alphanumeric word spans |
| [spell](pkg/spell) | Suggest words by Unicode edit distance, frequency and spelling with a symmetric delete index |
| [textscore](pkg/textscore) | Compare generated text with BLEU, chrF, ROUGE-N/L and word or character error rates. Use identical tokenization for comparable scores. |
| [textsplit](pkg/textsplit) | Split text into trimmed UTF-8 spans with a caller-supplied token budget and optional overlap |
| [stats](pkg/stats) | Merge running summaries, evaluate distribution tails and normal quantiles, run Welch and KS tests and compute Pearson and Spearman correlations |
| [stem](pkg/stem) | Stem lowercase English words with Snowball Porter2 3.2.1 |
| [subword](pkg/subword) | Encode preprocessed text with WordPiece or Unigram and decode Unigram IDs |
| [suffixarray](pkg/suffixarray) | Search a fixed byte corpus and compare suffix prefixes |
| [translit](pkg/translit) | Convert Unicode to ASCII with AnyAscii 0.3.3 and build byte-limited slugs. Results can be empty or collide. Never use for security checks or unique keys. |
| [disjoint_set](pkg/disjoint_set) | Union–find and Kruskal minimum spanning forests |
| [graph](pkg/graph) | Uniform and personalized PageRank, betweenness, all-pairs distances, minimum spanning forests, max flow, minimum-cost flow, k shortest simple routes, Leiden communities, Lengauer–Tarjan dominator trees, core numbers, triangle counts, transitivity, bridges, cut vertices, biconnected blocks, transitive reduction and critical paths |
| [hash](pkg/hash) | Heap-free one-shot XXH3, streaming XXH3 and MurmurHash3. All variants are unsafe against chosen keys. |
| [minhash](pkg/minhash) | Estimate Jaccard similarity and retrieve near-duplicate candidates |
| [hnsw](pkg/hnsw) | Exact and approximate nearest neighbours for dense vectors |

## Find an Express leak

Build [heapsnap](docs/heapsnap.md) with `blood pkg fetch && blood build heapsnap.main -o heapsnap`.
With the example snapshots from 200 and 2,200 requests, run

```sh
./heapsnap summary leak-200.heapsnapshot
./heapsnap diff leak-200.heapsnapshot leak-2200.heapsnapshot --fail-over 5MB
```

The diff showed 2,000 new `SessionRecord` objects retaining 8,368,000 bytes.
The largest group included the Map table. Its path ran through
`Context → sessions → Map → table`. Deleting each session after use made the check pass.

Snapshots can contain passwords, tokens and customer data. The CLI works
offline and hides string values unless you pass `--show-strings`. Object
names and property labels remain visible.
On Linux, agents can use [heapsnap mcp DIR](docs/heapsnap.md#mcp-over-stdio)
for the same reports over stdio with string values always hidden.

## Install one package

From your project's package directory, specify both the subdirectory and the declared package name.

```sh
blood pkg add https://github.com/thevilledev/blood-incantation.git \
  --branch main --path pkg/aho_corasick --name incantation.aho_corasick
```

Commit the resulting `package.lock` to pin the revision. This example finds both
`she` and `he` across a chunk boundary.

```blood
test "streaming matches" {
    let patterns: Vec<Vec<u8>> = [['h', 'e'], ['s', 'h', 'e']]
    let .Some(m) = incantation.aho_corasick.Matcher.compile(patterns) else { assert false; return }
    let hits: Vec<incantation.aho_corasick.Hit> = []
    m.feed("us") { hit => hits.push(hit) }?
    m.feed("he") { hit => hits.push(hit) }?
    assert hits.len() == 2
    assert hits[0].id == 1 && hits[0].start == 1 && hits[0].end == 4
}
```

[Graph guide](docs/graph.md) · [Benchmarks](docs/benchmarks.md) · [Contributing](CONTRIBUTING.md) · [Apache-2.0](LICENSE)
