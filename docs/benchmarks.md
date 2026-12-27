# Benchmarks

Build a native optimized executable with `blood build bench.main -o bench`.
Run each suite in a separate process for memory measurements. The default
`./bench` runs them all. Times are in nanoseconds and memory figures are in bytes.

| Command | Workload |
| --- | --- |
| `./bench graph` | Directed ring plus seven deterministic outgoing arcs per vertex. Also a complete directed weighted graph for Floyd–Warshall and the same edge list interpreted as undirected for Kruskal. |
| `./bench aho` | 10, 1,000 and 10,000 keys. Each scan reads 1 MiB. The miss case compares two full scans with Blood regex. The dense case counts all 131,072 hits. Peak RSS includes both engines and inputs. |
| `./bench bpe` | Count Cl100k tokens with a synthetic 284-token vocabulary. Five runs on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) gave medians of 64.59 MB/s on 106 KB of prose, 58.38 MB/s on 100 KB of code and 3.96 MB/s on 100 KB of repeated `a`. |
| `./bench suffix` | Build a suffix array over 128 KiB, then count all overlapping hits for 1,000 eight-byte queries using the index and a direct byte search. |
| `./bench minhash` | 1,010 sets with known intersection sizes. Report mean absolute Jaccard error, recall and false positives for 16 bands of 8 rows at a 0.7 threshold. |
| `./bench hnsw` | 5,000 vectors with 16 dimensions. Compare recall@10 and p95 latency against exhaustive search over 100 held-out queries. RSS growth per vector includes allocator overhead and appears when measurable. |
| `./bench iradix` | Retain 100,000 snapshots of service routes and query each newly inserted key in its own version. Five isolated runs on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17) gave median build and lookup totals of 104.6 ms and 46.6 ms. Peak process RSS including input strings was 140 MB. |
| `./bench linalg` | Dense symmetric diagonally dominant systems, factorization and one RHS solve. At n = 64 and 256, LU took 0.110 and 5.20 ms, Cholesky 0.047 and 2.20 ms. Pivoted QR on 1,000 × 20 took 0.724 ms. Medians of seven runs on Linux x86-64 (Intel Xeon, Blood 0.0.25, Clang 17). |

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
