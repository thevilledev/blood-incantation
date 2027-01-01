# blood-incantation

Libraries and CLI tools written in [Blood](https://github.com/anomalyco/blood) 0.0.28.
See the [changelog](CHANGELOG.md) for release notes and upgrade guidance.

## Libraries

The [package catalog](docs/packages.md) covers 67 standalone libraries.
Only `incantation.jpeg` requires `.Scheduler` for parallel decoding.
The other 66 libraries declare `caps: []`.

| Area | Packages |
| --- | --- |
| Drawing | [font](pkg/font), [paint](pkg/paint), [svg](pkg/svg) |
| Search & indexing | [aho_corasick](pkg/aho_corasick), [bm25](docs/bm25.md), [faiss](docs/faiss.md), [hnsw](pkg/hnsw), [interval](pkg/interval), [iradix](docs/iradix.md), [minhash](pkg/minhash), [suffixarray](pkg/suffixarray) |
| Text, Unicode & NLP | [bpe](pkg/bpe), [distance](pkg/distance), [hyphen](docs/hyphen.md), [language](pkg/language), [lexicon](pkg/lexicon), [linebreak](pkg/linebreak), [natural](pkg/natural), [normalize](pkg/normalize), [phonetic](pkg/phonetic), [segment](pkg/segment), [spell](pkg/spell), [stem](pkg/stem), [subword](pkg/subword), [textscore](pkg/textscore), [textsplit](pkg/textsplit), [translit](pkg/translit) |
| Graphs & geometry | [bvh](pkg/bvh), [disjoint_set](pkg/disjoint_set), [geodesy](docs/geodesy.md), [geometry](pkg/geometry), [geometry3d](docs/primitives.md), [graph](docs/graph.md), [kdtree](pkg/kdtree), [matching](pkg/matching), [mesh](docs/mesh.md), [orbit](docs/orbits.md), [overlay](docs/polygon-overlay.md), [point_cloud](docs/planes.md), [rtree](pkg/rtree), [spatial_join](docs/polygons.md), [trajectory](docs/tracks.md), [transform](docs/transforms.md), [triangulation](pkg/triangulation), [visibility](docs/visibility.md) |
| Math, signals & stats | [broadcast](docs/broadcast.md), [ddsketch](pkg/ddsketch), [fft](pkg/fft), [filter](docs/filter.md), [interpolation](docs/numerics.md), [linalg](pkg/linalg), [roots](docs/numerics.md), [sample](pkg/sample), [spectrum](docs/spectrum.md), [stats](pkg/stats), [wavelet_matrix](docs/wavelet_matrix.md) |
| Compression, hashing & encoding | [chunk](pkg/chunk), [consistent](docs/consistent.md), [deflate](pkg/deflate), [erasure](pkg/erasure), [hash](pkg/hash), [qr](docs/qr.md) |
| Imaging & color | [icc](pkg/icc), [jpeg](pkg/jpeg) |
| Analysis & codegen | [cochange](docs/cochange.md), [heapsnapshot](docs/heapsnapshot.md), [ptx](docs/ptx.md) |

## CLI tools

| App | Use it for |
| --- | --- |
| [heapsnap](docs/heapsnap.md) | Inspect V8 heap snapshots offline, enforce retained-byte budgets in CI, and serve redacted reports over [MCP stdio](docs/heapsnap.md#mcp-over-stdio) on Linux |
| [cochange](docs/cochange-cli.md) | Suggest related files from Git history, check staged changes, cluster Leiden groups, and score predictions (uses Blood's Git FFI grants) |

Build from the workspace root with Blood 0.0.28:

```sh
blood pkg fetch
blood build heapsnap.main -o heapsnap
blood build cochange.main -o cochange
```

## Install one package

From your project's package directory, specify both the subdirectory and the declared package name.

```sh
blood pkg add https://github.com/thevilledev/blood-incantation.git \
  --branch main --path pkg/aho_corasick --name incantation.aho_corasick
```

To install a [published release](https://github.com/thevilledev/blood-incantation/releases),
replace `--branch main` with its tag, for example `--tag v0.3.0`.
Commit the resulting `package.lock` to pin the revision.

This example finds both `she` and `he` across a chunk boundary.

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

[Package catalog](docs/packages.md) · [Graph guide](docs/graph.md) · [Benchmarks](docs/benchmarks.md) · [Contributing](CONTRIBUTING.md) · [Apache-2.0](LICENSE)
