# Changelog

## Unreleased

- [filter](docs/filter.md) adds streaming digital filters and frequency
  response measurements for real coefficients.
- [spectrum](docs/spectrum.md) adds amplitude spectra, spectrograms and
  Welch power estimates for real signals.
- [wavelet_matrix](docs/wavelet_matrix.md) adds range order statistics,
  threshold counts and median filters for finite series.

## [v0.3.0](https://github.com/thevilledev/blood-incantation/releases/tag/v0.3.0) — 2026-12-30

Twelve new libraries bring the [catalog](docs/packages.md) to 64.

- `font`, `paint` and `svg` add font shaping, colour glyphs, gradients, masks
  and clip paths for SVG rendering.
- `transform`, `geometry3d`, `overlay` and `visibility` add affine maps,
  ray and plane queries, polygon operations and line-of-sight calculations.
- `orbit` and `trajectory` add two-body propagation, track sampling and
  encounter searches. `broadcast`, `interpolation` and `roots` support
  batched calculations and numerical methods.

The workspace now requires Blood 0.0.28. Install the [pinned toolchain](CONTRIBUTING.md)
and run `blood pkg fetch`. HeapSnap continues to return JSON objects in
`structuredContent` with the updated MCP library.

[Changes since v0.2.0](https://github.com/thevilledev/blood-incantation/compare/v0.2.0...v0.3.0)

## [v0.2.0](https://github.com/thevilledev/blood-incantation/releases/tag/v0.2.0) — 2026-12-29

Seven new libraries bring the [catalog](docs/packages.md) to 52. This release
adds terrain and mesh queries, geographic coordinates, spatial joins, point
cloud analysis and ICC color transforms. It uses Blood 0.0.25.

### Upgrading from v0.1.1

- If you match JPEG enums exhaustively, handle the new `PixelFormat.Cmyk8`
  and `Subsampling.S440` cases. Improved rounding and chroma upsampling can
  change decoded pixels, including at reduced scales.
- The 52 library manifests and the `heapsnap` and `cochange` CLI manifests
  now declare version `0.2.0` explicitly. Both previous tags used Blood's
  default package version, so `blood pkg info` reported `0.1.0` even for
  v0.1.1. The `heapsnap` MCP server also reports `0.2.0`.

### Maps and spatial queries

- `geometry` can classify a batch of points against one ring, simplify a
  polyline to its original vertex indices, intersect segments and clip a
  segment to a rectangle. Use the retained indices to keep timestamps and
  elevations aligned.
- [`spatial_join`](docs/polygons.md) returns every polygon covering each
  point, including overlaps and shared edges. It uses an R-tree to shortlist
  candidates and `geometry` to distinguish interiors, boundaries and holes.
  Supply simple rings with disjoint holes inside their shell.
- [`rtree`](docs/rtree.md) and [`kdtree`](docs/kdtree.md) can build,
  validate and query caller-owned arrays. Reuse them for rectangle
  intersections, nearest boxes, nearest points, radius searches and DBSCAN.
  The existing owning tree APIs remain available.
- [`geodesy`](docs/geodesy.md) adds forward and inverse Web Mercator
  projection, XYZ tile bounds, antimeridian splitting and conversions from
  WGS84 positions to Earth-centered and local east-north-up coordinates.

### Terrain, meshes and point clouds

- `triangulation` adds exact orientation and in-circle signs, indexed
  convex hulls and Delaunay triangulation with optional constraints.
  Export face neighbors, locate points in batches, interpolate attributes
  with barycentric weights, extract contour segments and clip Voronoi
  cells to a rectangle.
- [`bvh`](docs/rays.md) accelerates ray casts, bounded occlusion tests,
  closest-point queries and signed distances on triangle meshes. Refit the
  hierarchy after moving vertices while keeping connectivity fixed.
- [`mesh`](docs/mesh.md) reports edge incidence, connected components,
  boundary loops, winding conflicts and non-manifold geometry. Its
  area-weighted shading normals are separate from the pseudonormals used
  for signed distance.
- [`point_cloud`](docs/planes.md) fits a plane to XYZ samples with PCA
  and estimates local normals from nearest neighbors. A validity mask
  identifies neighborhoods without a unique normal.

### Imaging and color

- `icc` reads ICC v2 and v4 profiles, supplies sRGB, Display P3 and Adobe
  RGB profiles and converts interleaved pixels with optional D50
  black-point compensation. Conversions preserve trailing alpha in
  padded RGB and CMYK data.
- `jpeg` adds CMYK output, 4:4:0 sampling and bounded recovery of damaged
  baseline and progressive files with `decode_recovered`. Recovery requires
  at least one decoded block. Strict decoding rejects truncated scans
  before allocating the image buffers.
- Fixed JPEG chroma handling at the bottom edge and aligned inverse DCT,
  upsampling and scaled decoding with libjpeg-turbo on the reference images.

[Changes since v0.1.1](https://github.com/thevilledev/blood-incantation/compare/v0.1.1...v0.2.0)

## [v0.1.1](https://github.com/thevilledev/blood-incantation/releases/tag/v0.1.1) — 2026-12-28

- Added `jpeg`, the 45th library, with baseline and progressive decoding,
  SIMD, parallel decoding, restart markers and scaling from 1/8 to full
  size. Output options include grayscale, RGB, RGBA and floating-point
  pixels. Added decoder benchmarks.
- Declared the `.Scheduler` capability required by the JPEG package.

[Changes since v0.1.0](https://github.com/thevilledev/blood-incantation/compare/v0.1.0...v0.1.1)

## [v0.1.0](https://github.com/thevilledev/blood-incantation/releases/tag/v0.1.0) — 2026-12-28

The first release shipped [44 standalone libraries](https://github.com/thevilledev/blood-incantation/blob/v0.1.0/docs/packages.md)
and two CLI tools for Blood 0.0.25. All 44 libraries declared `caps: []`.

### Search and indexing

- `aho_corasick` matched multiple patterns across stream boundaries.
  `suffixarray`, `interval` and `iradix` supported byte searches,
  interval queries and immutable radix snapshots with ordered scans.
- `bm25` ranked documents with eight-byte postings, removal, slot reuse
  and reciprocal rank fusion. `minhash` supported similarity estimates
  and locality-sensitive hashing.
- `hnsw` and `faiss` offered exact and approximate vector search,
  including graph indexes, IVF-Flat and residual product quantization.

### Text and Unicode

- `normalize`, `segment` and `linebreak` covered Unicode 18 normalization,
  word and sentence boundaries, and greedy and balanced line wrapping.
  Conformance tests covered UAX #15, #29 and #14. `hyphen` supported
  Liang patterns and exceptions.
- `bpe` loaded tiktoken vocabularies and supported Cl100k and O200k
  splitting. `subword` provided WordPiece and Unigram tokenization.
  `textsplit` built overlapping chunks within a token budget, and
  `lexicon` split words using a dictionary and UTF-8 byte spans.
- `distance` provided Unicode edit distances, fuzzy matching and ranked
  extraction. `spell` suggested corrections, `stem` implemented Snowball
  3.2.1 English stemming and `language` detected 70 languages using
  whatlang 0.18.0 scoring.
- `phonetic` generated Soundex, Metaphone and NYSIIS keys. `translit`
  provided AnyAscii 0.3.3 transliteration and slugs. `natural` sorted names
  with arbitrary-length digit runs.
- `textscore` measured BLEU-4, chrF2, ROUGE-N/L and token error rates.

### Graphs and geometry

- `graph` covered shortest paths and k shortest simple routes, max flow
  and minimum-cost flow, PageRank, betweenness, Leiden communities,
  dominators, core numbers, triangle counts, bridges, cut vertices,
  biconnected blocks, DAG reduction and critical paths.
- `disjoint_set` provided union–find and minimum spanning forests.
  `matching` supported bipartite matching, minimum vertex covers and
  rectangular minimum-cost assignment.
- `geometry` provided exact turn signs, convex hulls, signed area, point
  location and polyline simplification. `rtree` indexed closed rectangles.
  `kdtree` supported exact nearest and radius queries and deterministic DBSCAN.

### Math, signals and statistics

- `linalg` provided LU and Cholesky solves, pivoted QR, least squares,
  symmetric eigendecomposition, thin SVD and PCA. `fft` included
  mixed-radix and Bluestein transforms, real transforms and convolution.
- `stats` provided running summaries, distributions, Welch and two-sample
  KS tests and correlations. `ddsketch` estimated weighted quantiles and
  `sample` supported weighted choice, reservoirs and sampling without replacement.

### Compression, hashing and encoding

- `chunk` supported streaming FastCDC 2020 level 2. `consistent` implemented
  jump, weighted rendezvous and Maglev hashing. `hash` provided one-shot
  and streaming XXH3-64/128 and MurmurHash3 x86-32 and x64-128.
- `deflate` compressed and decompressed DEFLATE and zlib streams.
  `erasure` encoded, verified and repaired Reed–Solomon shards with SIMD.
  `qr` encoded Model 2 symbols for versions 1–40.

### Analysis, code generation and CLI tools

- `heapsnapshot` parsed V8 snapshots and computed retained sizes,
  dominators and retaining paths. The `heapsnap` CLI produced offline
  JSON reports, enforced growth limits in CI and served redacted reports
  over MCP stdio on Linux.
- The `cochange` library and CLI ranked related files from Git history,
  checked staged changes, clustered files and scored recommendations on
  held-out changes.
- `ptx` generated tiled f32 projections and single-token transformer
  kernels with f16 weights and cached grouped-query attention.
