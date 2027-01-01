# Package catalog

Each of the 67 libraries under `pkg/` is a standalone Blood 0.0.28 package.
All declare `caps: []` except `incantation.jpeg`, which declares `caps: [.Scheduler]`.

## Drawing

| Package | Use it for |
| --- | --- |
| [font](../pkg/font) | Read TrueType or CFF outlines, cmap, advances and legacy kerning from caller-supplied bytes |
| [paint](../pkg/paint) | Construct and stroke paths, rasterize solids and linear gradients, and composite premultiplied RGBA layers |
| [svg](../pkg/svg) | Render a bounded SVG subset with shapes, inline styles, local use references and linear gradients |

The SVG reader accepts byte slices and does no I/O. It follows Blood 0.0.25's
subset and skips unsupported elements. Callers requiring strict rejection
must check for unsupported features first. Masks and clip paths support local URL references, user or object bounds,
nested references, group isolation, alpha or luminance masks and per-shape
clip rules. Mask surfaces are cropped to the transformed region. Missing
references have no effect. Empty clips and masks are transparent. Cycles
fail with `ReferenceCycle`. Text, filters, patterns, CSS basic-shape clips
and radial gradients are outside this subset. Use
`render_with` for caller limits on pixels, layers, visits and elapsed time.

## Search & indexing

| Package | Use it for |
| --- | --- |
| [aho_corasick](../pkg/aho_corasick) | Find every matching pattern ID across byte chunks |
| [bm25](bm25.md) | Rank tokenized documents with compact BM25 postings and combine rankings with reciprocal rank fusion |
| [faiss](faiss.md) | Search dense vectors with exact L2 or inner product, IVF-Flat or compressed residual IVF-PQ |
| [hnsw](../pkg/hnsw) | Exact and approximate nearest neighbours for dense vectors |
| [interval](../pkg/interval) | Insert, delete and query half-open intervals |
| [iradix](iradix.md) | Branch immutable radix snapshots and scan byte prefixes in order |
| [minhash](../pkg/minhash) | Estimate Jaccard similarity and retrieve near-duplicate candidates |
| [suffixarray](../pkg/suffixarray) | Search a fixed byte corpus and compare suffix prefixes |

## Text, Unicode & NLP

| Package | Use it for |
| --- | --- |
| [bpe](../pkg/bpe) | Encode, count and decode ordinary text with caller-supplied byte-pair vocabularies and Cl100k or O200k splitting |
| [distance](../pkg/distance) | Unicode Levenshtein with a cutoff, Jaro–Winkler, indel distance and ranked fuzzy ratios preserving case and punctuation |
| [hyphen](hyphen.md) | Find discretionary breaks inside words with Liang patterns and explicit exceptions |
| [language](../pkg/language) | Detect 70 languages with ISO 639-3 codes and whatlang 0.18.0 confidence. Use at least 50 letters when possible. Only the first 8 KiB count. |
| [lexicon](../pkg/lexicon) | Split unspaced text with caller-supplied word frequencies and use the spans for [BM25 search](../apps/bench/lexicon.blood) |
| [linebreak](../pkg/linebreak) | Find Unicode 18 line breaks and wrap text greedily or by minimizing squared slack |
| [natural](../pkg/natural) | Sort names by ASCII digit value and Unicode code point, breaking ties by fewer leading zeros |
| [normalize](../pkg/normalize) | Normalize and check Unicode 18.0.0 text in NFC, NFD, NFKC and NFKD |
| [phonetic](../pkg/phonetic) | Match English names with American Soundex, jellyfish 1.3.0 Metaphone (TH → 0) and full NYSIIS. Only A–Z survive uppercasing. Use [translit](../pkg/translit) first for accents. |
| [segment](../pkg/segment) | Find Unicode 18 word and sentence boundaries and visit alphanumeric word spans |
| [spell](../pkg/spell) | Suggest words by Unicode edit distance, frequency and spelling with a symmetric delete index |
| [stem](../pkg/stem) | Stem lowercase English words with Snowball Porter2 3.2.1 |
| [subword](../pkg/subword) | Encode preprocessed text with WordPiece or Unigram and decode Unigram IDs |
| [textscore](../pkg/textscore) | Compare generated text with BLEU, chrF, ROUGE-N/L and word or character error rates. Use identical tokenization for comparable scores. |
| [textsplit](../pkg/textsplit) | Split text into trimmed UTF-8 spans with a caller-supplied token budget and optional overlap |
| [translit](../pkg/translit) | Convert Unicode to ASCII with AnyAscii 0.3.3 and build byte-limited slugs. Results can be empty or collide. Never use for security checks or unique keys. |

## Graphs & geometry

| Package | Use it for |
| --- | --- |
| [bvh](../pkg/bvh) | Cast rays, find closest points, [test occlusion and refit moving meshes](rays.md). Use a closed, consistently oriented mesh for signed distance. |
| [disjoint_set](../pkg/disjoint_set) | Union–find and Kruskal minimum spanning forests |
| [geodesy](../pkg/geodesy) | [Web Mercator, XYZ tiles, date-line splitting and WGS84 scene coordinates](geodesy.md), plus [inverse frames and geodesics](ellipsoid.md) |
| [geometry](../pkg/geometry) | Classify planar turns and points against a ring or [a polygon with holes](polygons.md), compute hulls and signed areas, intersect and clip segments, and simplify polylines to points or source indices |
| [geometry3d](primitives.md) | Intersect lines with analytic bodies, project to segments and measure distances |
| [graph](graph.md) | Uniform and personalized PageRank, betweenness, all-pairs distances, minimum spanning forests, max flow, minimum-cost flow, k shortest simple routes, Leiden communities, Lengauer–Tarjan dominator trees, core numbers, triangle counts, transitivity, bridges, cut vertices, biconnected blocks, transitive reduction and critical paths |
| [kdtree](kdtree.md) | Find exact nearest and radius neighbors and cluster points with DBSCAN using an owned tree or caller-owned buffers |
| [matching](../pkg/matching) | Find a maximum bipartite matching and minimum vertex cover or minimize rectangular assignment cost. Use large finite penalties for forbidden pairs. Check for selected penalties and loss of precision at extreme cost ranges. |
| [mesh](mesh.md) | Diagnose triangle connectivity, trace boundary loops and compute area-weighted vertex normals |
| [orbit](orbits.md) | Convert inertial states to elements, propagate conics and change frames |
| [overlay](polygon-overlay.md) | Compute planar unions, intersections and differences |
| [point_cloud](planes.md) | Fit a plane with PCA and estimate local normals from nearest neighbors |
| [rtree](rtree.md) | Search closed rectangles for intersections and nearest boxes. Build and query a packed Hilbert R-tree in caller-owned buffers. |
| [spatial_join](polygons.md) | Find every polygon covering each point with an R-tree and exact ring tests, distinguishing boundaries from interiors |
| [trajectory](tracks.md) | Sample movement, estimate derivatives and measure encounters |
| [transform](transforms.md) | Compose affine transforms and interpolate rotations |
| [visibility](visibility.md) | Test sight lines and sample sensor footprints |
| [triangulation](../pkg/triangulation) | Compute exact orientation and in-circle signs, indexed hulls and Delaunay triangulations with optional constraints. Sample terrain, extract contours and clip Voronoi cells to a rectangle. |

For `triangulation`, pass interleaved x/y pairs. Check for an even length,
at most `MAX_POINTS` pairs and `first_bad_coord(xy) == xy.len()` (zero or
magnitudes from 1e-60 to 1e60). Duplicate positions use the lowest index.
Use `neighbors(false)` for the rows of `triangles()` and `neighbors(true)`
for `interior()`. Sample indexed faces with `locate_batch`, or feed candidates
from a spatial index to `Sample.consider`.

## Math, signals & stats

| Package | Use it for |
| --- | --- |
| [broadcast](broadcast.md) | Match row-major batches across singleton axes without expanding operands |
| [ddsketch](../pkg/ddsketch) | Merge weighted signed quantiles with relative error bounds and explicit low-magnitude collapse |
| [fft](../pkg/fft) | Transform real or complex signals of any positive length with reusable double-precision plans and compute linear convolution |
| [filter](filter.md) | Apply FIR and IIR filters to samples or streams and measure frequency response magnitude and phase |
| [interpolation](numerics.md) | Interpolate linear, cubic Hermite and natural spline data |
| [roots](numerics.md) | Solve bracketed scalar equations with optional derivatives |
| [linalg](../pkg/linalg) | Solve dense systems with LU or Cholesky and fit least squares with pivoted QR. Jacobi symmetric eigenvalues, thin SVD and PCA for up to a few hundred columns |
| [sample](../pkg/sample) | Draw weighted choices, uniform subsets, reservoirs and exponential, gamma, Poisson and binomial variates. Seeded streams differ from NumPy and are unsuitable for secrets. |
| [spectrum](spectrum.md) | Measure real signal amplitudes, spectrograms and Welch power densities with reusable packed FFT plans |
| [stats](../pkg/stats) | Merge running summaries, evaluate distribution tails and normal quantiles, run Welch and KS tests and compute Pearson and Spearman correlations |
| [wavelet_matrix](wavelet_matrix.md) | Index a series for range selection, threshold counts and sliding median filters |

## Compression, hashing & encoding

| Package | Use it for |
| --- | --- |
| [chunk](../pkg/chunk) | Split byte streams into content-defined chunks for deduplication with FastCDC 2020 level 2 |
| [consistent](consistent.md) | Assign keys to shards with jump, weighted rendezvous replicas or Maglev |
| [deflate](../pkg/deflate) | Compress and decompress RFC 1951 raw DEFLATE and RFC 1950 zlib streams with SIMD match comparison, dynamic Huffman encoding and reusable scratch buffers |
| [erasure](../pkg/erasure) | Encode and repair Reed–Solomon shards with SIMD (up to 256 shards). Store a checksum per shard to identify corruption. |
| [hash](../pkg/hash) | Heap-free one-shot XXH3, streaming XXH3 and MurmurHash3. All variants are unsafe against chosen keys. |
| [qr](../pkg/qr) | Encode Model 2 QR codes at all four correction levels. [Terminal example](qr.md) |

## Imaging & color

| Package | Use it for |
| --- | --- |
| [icc](../pkg/icc) | Parse ICC v2 and v4 profiles, build color transforms with optional black-point compensation and convert interleaved pixels. Includes sRGB, Display P3 and Adobe RGB profiles. |
| [jpeg](../pkg/jpeg) | Decode baseline and progressive JPEGs with SIMD and optional parallelism. Scale from 1/8 to full size, output grayscale, RGB, RGBA or CMYK and recover partial images with `decode_recovered`. Requires `.Scheduler`. |

## Analysis & codegen

| Package | Use it for |
| --- | --- |
| [cochange](cochange.md) | Rank files that change together and export weighted pairs for clustering |
| [heapsnapshot](heapsnapshot.md) | Read V8 heap snapshots, compute dominators and retained sizes, trace retaining paths and compare growth |
| [ptx](ptx.md) | Generate packed f32 projection and single-token transformer PTX |
