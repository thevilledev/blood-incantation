# Changelog

## Unreleased

- Add Model 2 QR encoding for versions 1–40 with numeric, alphanumeric and byte modes.
- Add AnyAscii 0.3.3 transliteration and word-aware ASCII slugs in `translit`.
- Add an in-memory BM25 index with removal and reciprocal rank fusion.
- Compact BM25 postings to eight bytes and recycle document slots after list compaction.
- Add byte-pair tokenization with tiktoken vocabulary loading and Cl100k and O200k text splitting.
- Add textsplit for overlapping, token-budgeted chunks at Unicode boundaries.
- Add greedy WordPiece and Viterbi Unigram tokenization with caller-supplied vocabularies.
- Add streaming FastCDC 2020 level 2 content-defined chunking.
- Add jump, weighted rendezvous and Maglev consistent hashing.
- Add DDSketch for weighted relative-error quantiles with bounded bins per sign.
- Add Unicode indel and fuzzy ratios, ranked extraction and bit-parallel Levenshtein to distance.
- Add systematic Reed–Solomon encoding, parity verification and missing shard recovery to erasure.
- Speed up erasure encoding, verification and repair with 32-byte SIMD lookups.
- Add mixed-radix and Bluestein FFTs, real transforms and linear convolution.
- Add DAG transitive reduction and critical paths with earliest and latest task starts.
- Add weighted personalized PageRank with seed-based restarts and dangling mass redistribution.
- Add seeded Leiden community detection and modularity for weighted undirected graphs.
- Add core numbers, triangle counts and transitivity for undirected graphs, ignoring loops and duplicate edges.
- Add bridges, cut vertices and vertex-biconnected blocks for undirected multigraphs.
- Add scalar XXH3-64/128 with heap-free one-shot hashing and streaming and MurmurHash3 x86-32 and x64-128.
- Add immutable radix tree snapshots with ordered scans and prefix deletion.
- Add exact k-d tree nearest and radius queries and deterministic DBSCAN clustering.
- Add dense LU and Cholesky solves, column-pivoted QR and full-rank least squares.
- Add symmetric eigendecomposition, thin SVD and PCA to linalg.
- Add Unicode 18 line breaking with greedy and balanced wrapping and UAX #14 conformance checks.
- Add bipartite matching with minimum vertex covers and rectangular minimum-cost assignment.
- Add streaming multi-pattern matching, string distances, interval trees and suffix arrays.
- Add union–find, minimum spanning forests, PageRank, betweenness, all-pairs shortest paths and max flow.
- Add MinHash with locality-sensitive hashing and HNSW with an exact search baseline.
- Add Unicode 18.0.0 normalization and conformance checks for all four UAX #15 forms.
- Add a packed Hilbert R-tree for closed rectangle intersections and nearest boxes.
- Add weighted choice, sampling without replacement, reservoirs and four probability distributions.
- Add bounded language detection for 70 languages using whatlang 0.18.0 script, alphabet and trigram scoring.
- Add default Unicode 18 word and sentence segmentation with UAX #29 conformance checks.
- Add running summaries, distribution functions, Welch and two-sample KS tests and correlations.
- Add Snowball 3.2.1 English stemming for lowercase words.
