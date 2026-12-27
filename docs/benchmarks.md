# Benchmarks

Build a native optimized executable with `blood build bench.main -o bench`.
Run each suite in a separate process for memory measurements. The default
`./bench` runs them all. Times are in nanoseconds and memory figures are in bytes.

| Command | Workload |
| --- | --- |
| `./bench graph` | Directed ring plus seven deterministic outgoing arcs per vertex. Also a complete directed weighted graph for Floyd–Warshall and the same edge list interpreted as undirected for Kruskal. |
| `./bench dominators` | Five-run medians on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) were 25.06 ms for a 100,000-vertex directed ring with two additional deterministic arcs per vertex (300,000 edges), 0.49 ms for a 10,000-vertex chain with 5,000 nested loops and 1.18 ms for a doubly linked list with 20,000 entries and an owner pointing to both ends (40,000 edges). Excludes CSR construction. |
| `./bench heapsnapshot` | Parse a generated ring of 100,000 objects with one property each and two shared strings (3,028,955 bytes). Five-run median on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) was 233 MB/s. Snapshot buffers reserved 56.0 bytes per node, excluding input, allocator overhead and temporary storage. Generation is outside the timer. |
| `./bench heapsnapshot` (retention) | Five-run medians on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) were 4.73 ms for the same 100,000-node ring and 0.88 ms for a doubly linked list of 20,000 entries held at both ends by one owner. Root totals were 3,200,000 and 640,032 bytes respectively. Timings include graph construction, dominators and summation, excluding parsing. |
| `./bench routes` | Ten shortest simple routes from 0 to 9,999. Five-run medians on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) were 40.81 ms for a 100 × 100 bidirectional unit grid and 4.50 ms for 10,000 vertices with six seeded random outgoing arcs each (weights 1–100). Includes reverse distances and excludes CSR construction. |
| `./bench min_cost_flow` | Five-run medians on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) were 62.57 ms for 200 × 200 transport (40,400 edges) and 7.86 ms for a sparse chain with shortcuts (10,000 vertices, 19,902 edges). |
| `./bench biconnected` | Bridges, cut vertices and sorted blocks on 100,000 vertices and 400,000 deterministic undirected edges. Seven-run median excluding CSR construction was 23.55 ms on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17). |
| `./bench personalized` | Weighted PageRank on 100,000 vertices and 800,000 edges. Seven-run medians on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) were 31.46 ms with one seed (26 iterations) and 28.68 ms with 100 seeds (24 iterations). Damping 0.85, total L1 tolerance 1e-10. |
| `./bench hash` | 16 B / 256 B / 1 MiB (100,000 / 20,000 / 8 calls). Median ns/call over 11 runs on one Linux x86-64 Intel Xeon CPU, Blood 0.0.25, Clang 17. XXH3-64 seeded 3.7 / 45 / 149330, unseeded 4.6 / 39 / 148498. XXH3-128 seeded 4.9 / 47 / 152155, unseeded 5.7 / 42 / 151813. Seeded XXH3 starts at 1 and increments per call. Unseeded windows cycle through offsets 0–16. Murmur3-32 6.1 / 90 / 433203, Murmur3-128 6.4 / 47 / 190751, std XXH64 4.2 / 29 / 83617, std wyhash 3.6 / 30 / 205562. |
| `./bench aho` | 10, 1,000 and 10,000 keys. Each scan reads 1 MiB. The miss case compares two full scans with Blood regex. The dense case counts all 131,072 hits. Peak RSS includes both engines and inputs. |
| `./bench bm25` | Index 100,000 documents of 12 terms from a 10,000-term Zipf distribution (s=1), then run 100 two-term top-10 queries. Remove and reinsert 60,000 IDs. Five isolated runs per revision on the same Linux x86-64 Intel Xeon VM (Blood 0.0.25, Clang 17) gave medians of 86.90 ms build, 87.46 µs p50, 740.41 µs p95 and 288 RSS bytes/doc, down from 240.06 ms, 118.85 µs, 1,111.33 µs and 1,344 bytes/doc at ef6485d. Removal and reinsertion took 80.34 ms combined. |
| `./bench bpe` | Count Cl100k tokens with a synthetic 284-token vocabulary. Five runs on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) gave medians of 64.59 MB/s on 106 KB of prose, 58.38 MB/s on 100 KB of code and 3.96 MB/s on 100 KB of repeated `a`. |
| `./bench chunk` | FastCDC level 2 at 4/16/64 KiB, 16 passes over 1 MiB. Seven-run medians on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) were 1645 MB/s on seeded bytes and 1372 MB/s on zeros. A one-byte midpoint insertion preserved 52 of 53 chunks byte for byte. |
| `./bench cochange` | Five-run medians on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) were 27.15 ms to learn 10,000 five-item groups over 5,000 IDs, 3.79 ms for 1,000 single-seed top-five queries and 20.01 ms to export 99,590 edges at minimum weight 0.25. Input generation excluded. |
| `cochange score` | Whole-process medians of three runs on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) were 1.971 s for Redis and 0.792 s for Flask. See [revisions and hit rates](cochange-cli.md#measured-results). |
| `./bench consistent` | Seven-run medians on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17). At 10 / 1,000 sorted equal-weight nodes, jump reached 47.87M / 15.08M lookups/s, single-replica rendezvous 2.17M / 28,138 and Maglev 374.43M / 394.29M. Maglev built 65,537 slots in 2.58 / 3.56 ms. Sequential keys, 1M lookups per case except rendezvous (100k / 1k). |
| `./bench cores` | Core numbers and triangles on 100,000 vertices and 800,000 input edges. Seven-run medians excluding CSR construction on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) were 87.72 and 169.36 ms with uniform endpoints, 60.54 and 78.66 ms with four hubs each joined to all 99,996 non-hubs. |
| `./bench dag` | Seven-run medians excluding CSR construction on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17). Reduction on 5,000 vertices and 100,000 forward edges kept 18,670 pairs in 5.28 ms. Scheduling a 100,000-vertex chain with 100-step shortcuts (199,899 edges) took 3.54 ms. |
| `./bench ddsketch` | 100,000 deterministic log-normal samples (μ=0, σ=1). Seven-run medians on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17). DDSketch (1%, 512 bins per sign, no collapse) reached 34.76M adds/s with 4,096 payload bytes and 0.589% relative p99 error. KLL (k=200, seed 42) reached 42.11M adds/s with 4,756 payload bytes and 2.298% error against the same sorted sample. |
| `./bench distance` | Best 5 by ratio from 10,000 numbered Alex Smith names in 2.76 ms. Levenshtein pairs with two substitutions per eight scalars at lengths 16, 64 and 1,024 took 378 → 313, 3,575 → 912 and 769,801 → 52,320 ns per pair after switching to Myers. Medians of five runs on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17). |
| `./bench erasure` | 10 data + 4 parity shards, rebuilding four missing data shards. Median MB/s over original data in seven alternating scalar/SIMD pairs on Linux x86-64 (Intel Xeon VM, Blood 0.0.25, Clang 17). At 1 MiB per shard, encode rose from 356 to 1,310 and rebuild from 377 to 1,918. At 32 KiB + 31 bytes, encode rose from 404 to 5,265 and rebuild from 409 to 5,548. |
| `./bench fft` | Seven-run medians on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17). Planned complex forward transforms at 1,024 / 65,536 / 100,000 / 65,537 points took 59.5 µs / 6.06 ms / 8.52 ms / 55.03 ms. Equal-length convolution including planning crossed over between 3,072 (direct 1.09 ms, FFT 1.32 ms) and 3,584 samples per input (direct 2.52 ms, FFT 1.30 ms). |
| `./bench stem` | Stem 1,000 generated words (10 prefixes × 10 roots × 10 endings) 100 times. Median of seven runs on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) was 4,327,024 words/s. |
| `./bench suffix` | Build a suffix array over 128 KiB, then count all overlapping hits for 1,000 eight-byte queries using the index and a direct byte search. |
| `./bench minhash` | 1,010 sets with known intersection sizes. Report mean absolute Jaccard error, recall and false positives for 16 bands of 8 rows at a 0.7 threshold. |
| `./bench natural` | Sort the same permutation of 100,000 names from file0.txt to file99999.txt. Five-run medians on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) were 41.85 ms for natural order and 21.33 ms for plain sort. |
| `./bench phonetic` | Encode 16 English names 10,000 times each. Five-run medians on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) in names/s were 15,418,659 for Soundex, 15,674,907 for Metaphone and 18,830,292 for NYSIIS. |
| `./bench normalize` | Convert 1 MiB each of ASCII, accented NFC and NFD to NFC. Five isolated runs on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) gave medians of 0.60 ms, 4.19 ms and 41.09 ms respectively. |
| `./bench qr` | Encode 20, 200 and 2,300 bytes at Medium (versions 2, 10 and 40). Five-run medians on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) were 18,555, 1,923 and 246 codes/s respectively. |
| `./bench rtree` | 100k / 1M boxes, fanout 16. Seven-run medians on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17). Build 25.70 / 311.15 ms. A 1% × 1% window took 11.38 / 14.82 µs versus 0.520 / 5.969 ms scanning. Nearest 10 took 8.45 / 10.99 µs versus 1.346 / 13.438 ms scanning. |
| `./bench sample` | One million draws per workload, excluding alias table construction. Five-run medians on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) in million draws/s were 87.11 and 25.62 for 10 and 1M weights, 24.22 and 35.26 for Poisson means 3 and 300. |
| `./bench lexicon` | Segment 1,500,000 bytes of concatenated five-character Chinese numeral strings with a 100,000-word uniform dictionary. Twelve isolated runs on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) gave a median of 6.38 MB/s (range 1.72–10.60) excluding dictionary construction. |
| `./bench language` | Detect repeated English prose at 20, 200 and 2,000 characters. Five-run medians (300 detections per size per run) on Linux x86-64, Intel Xeon, Blood 0.0.25 and Clang 17 were 9,151, 8,715 and 5,738 detections/s respectively. |
| `./bench segment` | Visit words in 1 MiB each of ASCII prose and mixed scripts. Seven-run medians on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) were 9.73 and 7.82 million words/s respectively. |
| `./bench spell` | 100,000 generated nine-letter words, radius 2 and prefix 7. Five isolated runs on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) gave medians of 431.67 ms to build and 943 RSS delta bytes/word including allocator overhead. For 32 single-substitution queries (top 5), distances 1 and 2 reached 518,955 and 362,911 lookups/s over 100 passes. A single pass with `distance.extract` and ASCII OSA reached 421 and 67 lookups/s respectively. |
| `./bench textscore` | Corpus BLEU-4 and chrF2 plus pairwise ROUGE-2, ROUGE-L and WER on 10,000 copies of a 20-token pair with two substitutions. Five-run median 529.13 ms on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17), excluding tokenization. |
| `./bench textsplit` | Split 1 MiB of prose at 512 units without overlap. Five-run medians on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) were 42.61 ms by grapheme (2,098 chunks, 19.99 measure calls/chunk) and 307.74 ms by Cl100k with the synthetic 284-token vocabulary (1,498 chunks, 21.99 calls/chunk). |
| `./bench subword` | Encode 348,866 bytes of numbered stems with an `ing` suffix using synthetic 30,000-piece vocabularies. Five-run medians on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) were 94.70 MB/s for WordPiece and 29.02 MB/s for Unigram, excluding construction. |
| `./bench translit` | Convert 1 MiB each of ASCII, Cyrillic and Chinese. Five-run medians on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) were 0.064, 6.18 and 4.80 ms for `ascii` and 6.97, 9.42 and 15.46 ms for full-length `slug`. |
| `./bench stats` | Seven-run medians on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) were 6.10 ms for 1,000,000 Summary.add calls and 25.24 ms for two-sample KS on 2 × 100,000 unsorted values. |
| `./bench faiss` | [Recall@10, payload bytes and latency](faiss.md#benchmark) for Flat, IVF-Flat and IVF-PQ on 10,000 dense vectors at four probe counts. |
| `./bench geometry` | 100,000 easy and one-ULP turns took 1.36 and 3.04 ms respectively. Hull of 100,000 points took 24.10 ms and 1,000 locations on a 1,000-vertex ring took 3.46 ms. Five-run medians on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17). |
| `./bench hnsw` | 5,000 vectors with 16 dimensions. Compare recall@10 and p95 latency against exhaustive search over 100 held-out queries. RSS growth per vector includes allocator overhead and appears when measurable. |
| `./bench iradix` | Retain 100,000 snapshots of service routes and query each newly inserted key in its own version. Five isolated runs on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) gave median build and lookup totals of 104.6 ms and 46.6 ms. Peak process RSS including input strings was 140 MB. |
| `./bench kdtree` | 100,000 3D points in the unit cube. Build 32.52 ms, nearest 10 per query 3.97 µs, DBSCAN (radius 0.02, minimum 5) 85.45 ms. On 5,000 points in 2D, 8D and 16D, nearest 10 took 1.33, 31.49 and 75.43 µs vs HNSW exact scan 19.09, 32.52 and 68.30 µs. Five-run medians on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17), averaging 100 held-out queries per run. |
| `./bench leiden` | 100,000 vertices and 800,000 unit-weight edges, seven within each vertex’s planted group of 100 and one random per vertex. Median 957.9 ms over five runs, modularity 0.874818 at resolution 1 and seed 42 on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17). |
| `./bench linalg` | Dense symmetric diagonally dominant systems, factorization and one RHS solve. At n = 64 and 256, LU took 0.110 and 5.20 ms, Cholesky 0.047 and 2.20 ms. Pivoted QR on 1,000 × 20 took 0.724 ms. Medians of seven runs on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17). |
| `./bench linebreak` | Wrap 1 MiB of prose at 80 terminal columns. Seven-run medians on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) were 24.50 ms greedy and 27.17 ms balanced. |
| `./bench hyphen` | Query 65,536 words of 13 letters against 4,096 generated patterns, excluding dictionary construction. Seven-run median on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) was 1,341,930 words/s. |
| `./bench matching` | Minimum-cost assignment on 100×100 and 500×500 matrices took 0.394 ms and 17.76 ms. Bipartite matching with a minimum vertex cover on 100,000 vertices per side and 500,000 edges took 219.86 ms. Five-run medians on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17), excluding input generation. |
| `./bench svd` | Dense symmetric eigen at n = 64 and 128 took 4.71 and 44.83 ms. Thin SVD on 1,000 × 32 took 16.05 ms. Medians of seven runs on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17). |

## Graph measurements

Median of seven alternating runs on a Linux x86-64 VM (Intel Xeon, Blood
0.0.25, Clang 17). Input generation and CSR construction are outside the timed
regions. Max flow includes building the residual network.

| Algorithm | Input | Median |
| --- | --- | ---: |
| PageRank | 100,000 vertices, 800,000 edges, 19 iterations | 16.86 ms |
| Dinic max flow | Same graph, vertex 0 to 99,999 | 83.57 ms |
| Brandes betweenness | 500 vertices, 4,000 edges | 15.50 ms |
| Floyd–Warshall | 256 vertices, 65,280 edges | 23.11 ms |
| Kruskal via CSR | 256 vertices, 65,280 weighted edges | 7.67 ms |

Contiguous residual adjacency and stopping BFS when it reaches the sink
reduced the median flow time from 254.09 ms to 83.57 ms on this workload.
Graph topology and edge order affect the number of augmentations. CI runs
the suites as smoke tests and prints timings for the runner.
