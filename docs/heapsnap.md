# heapsnap

Run from the workspace root with Blood 0.0.25. The binary needs local file
access and uses read-only mappings. Take both snapshots in the same V8
process. Wait for the files to finish writing before opening them.

```sh
blood pkg fetch
blood build heapsnap.main -o heapsnap
./heapsnap summary app.heapsnapshot
./heapsnap top app.heapsnapshot --limit 20 --json
./heapsnap path app.heapsnapshot @154721
./heapsnap diff before.heapsnapshot after.heapsnapshot --fail-over 5MB
```

- `summary` counts all nodes and prints the bytes retained by the root.
- `top` ranks reachable non-root nodes by retained bytes, breaking ties by
  lowest ID. Use an ID from this snapshot with `path` to see a shortest
  retaining chain.
- `diff` ranks changed groups by bytes retained by new members. It traces
  the largest reachable new member of the leading group, breaking ties
  by lowest ID. The JSON path is null when no such member exists.
  See [growth semantics and ID overlap checks](heapsnapshot.md).
- `top` and `diff` default to 20 rows. Both include a total before limiting.
  Every command accepts `--json`. Names and edge labels use JSON quoting
  in both formats, including escapes for terminal controls.
- String nodes are redacted by default. Use `--show-strings` only with
  trusted output destinations. Plain strings still form one group in
  diffs. Treat paths and names as sensitive even with redaction enabled.

## MCP over stdio

On Linux, configure your MCP client to launch the binary with one or more
trusted snapshot directories, for example

```json
{
  "mcpServers": {
    "heapsnap": {
      "command": "/opt/bin/heapsnap",
      "args": ["mcp", "/data/snapshots"]
    }
  }
}
```

Give the agent canonical absolute paths under those directories.
The server checks the opened regular file through `/proc/self/fd` before
mapping it. Symlinks and parent traversal are rejected. Keep snapshots
stable while in use. The two most recently used parsed snapshots stay in
memory until eviction or shutdown. Each call checks the path, byte size,
modification time and file identity. Retention is recomputed on demand.

| Tool | Arguments |
| --- | --- |
| `summary` | `file` |
| `top` | `file`, optional positive integer `limit` |
| `path` | `file`, numeric V8 object `id` without the CLI's `@` |
| `diff` | `before`, `after`, optional positive integer `limit` |

Each tool returns the CLI's redacted JSON as structured content and text.
Rankings default to 20 rows with the full total. Retaining paths include
every step. String nodes always stay hidden. Property names and other
labels reach the client, so use a trusted client and model.

### Express diagnosis transcript

With the generator below on Node 24.22.3 and Express 4.22.3, a local
Qwen2.5-3B-Instruct Q4_K_M agent chose a call given the two file paths
and tool catalog. A Python client sent that call over stdio, rendered
each path step as an arrow and passed the report to a fresh context
of the same model. The model had no application source. Earlier attempts
with raw JSON repeated the call or misidentified the owner. This run
used a prompt directing attention to the edge leaving the context.

```text
Diagnose a memory leak. Before: /tmp/m5/leak-200.heapsnapshot. After: /tmp/m5/leak-2200.heapsnapshot. Choose one MCP tool. Respond only with JSON of the form {"name":..., "arguments":{...}}, setting limit to 3. [tools/list schemas omitted]
{"name": "diff", "arguments": {"before": "/tmp/m5/leak-200.heapsnapshot", "after": "/tmp/m5/leak-2200.heapsnapshot", "limit": 3}}
MCP diff: 146 groups. Top rows: [{"kind": "array", "name": "", "added": 8, "removed": 7, "self_growth": 131048, "retained": 9338680}, {"kind": "object", "name": "SessionRecord", "added": 2000, "removed": 0, "self_growth": 80000, "retained": 8368000}, {"kind": "object", "name": "Array", "added": 2014, "removed": 16, "self_growth": 63936, "retained": 8288960}]
Retaining path for the largest group: GC root --[1]--> (GC roots) --[19]--> (Stack roots) --28--> system / Context --sessions--> Map --table--> array
What variable is responsible for the leak? Identify the variable name (edge label leaving the context) and the collection type. Answer in one sentence.
The variable name responsible for the leak is "sessions", and the collection type is Map.
```

## Exercise the CI check

Use a private scratch directory for the [generator](../apps/heapsnap/generate.cjs)
and snapshots. Node 22.24.0 and Express are needed only for this example.
The generator serves requests on loopback.

```sh
work=$(mktemp -d)
cp heapsnap apps/heapsnap/generate.cjs "$work/"
cd "$work"
npm install --ignore-scripts express@4.22.3
node generate.cjs leak
node generate.cjs fixed
```

A CI step can use the following script with `MODE=leak` or `MODE=fixed`.

```sh
set -eu
./heapsnap diff "$MODE-200.heapsnapshot" "$MODE-2200.heapsnapshot" --fail-over 5MB
```

The budget applies to the **largest group's retained bytes**. Groups can
overlap, so adding their sizes would double count. Use integer bytes or
decimal KB, MB or GB. A value strictly above the limit returns 1 after
printing the report. At or below the limit returns 0. Usage, input and
analysis errors return 2. In our runs the leading groups retained
9,330,336 bytes (exit 1) and 454,656 bytes (exit 0), respectively.

## Whole-process measurements

Three runs per file, Linux x86-64 VM with eight Intel Xeon vCPUs, Clang 17,
Blood 0.0.25 and Node 22.24.0. Cells give wall time ranges in seconds
and maximum peak RSS in MiB, rounded. Each process opens the same local
file and computes retained sizes, including startup and shutdown.

| Snapshot | Nodes | heapsnap | Rust v8-heap-parser 1.1.0 | memlab 2.0.7 |
| --- | ---: | ---: | ---: | ---: |
| Sessions (535,401,133 bytes) | 6,453,214 | 3.22–3.62 / 1,136 | 5.69–6.45 / 2,944 | 18.47–19.91 / 1,806 |
| TypeScript (264,247,406 bytes) | 2,044,661 | 1.60–1.83 / 533 | 4.09–4.22 / 1,378 | 9.95–12.32 / 823 |

memlab also builds indexes, annotates paths and marks detached React
Fiber nodes. Rust reads into a byte buffer and heapsnap maps the input.
Some runs shared the VM with other work. The file cache was not cleared.
All three counted the same nodes. Blood's root totals were 306,934,325
and 208,545,072 bytes, respectively, 512 bytes below both comparators
on these inputs. Blood excludes unreachable nodes from the root.
These measurements cover Node on Linux only.

To repeat, continue in the scratch directory above with Cargo and GNU time.

```sh
npm install --ignore-scripts typescript@5.8.3 @memlab/core@2.0.7
node --max-old-space-size=8192 generate.cjs sessions
node --max-old-space-size=8192 generate.cjs typescript

cargo init --bin --name heapcompare
cargo add v8-heap-parser@=1.1.0
cat >src/main.rs <<'RUST'
fn main() {
    let bytes = std::fs::read(std::env::args().nth(1).unwrap()).unwrap();
    let graph = v8_heap_parser::decode_slice(&bytes).unwrap();
    println!("{} {}", graph.nodes().len(), graph.retained_size(0));
}
RUST
cargo build --release
cat >mem.cjs <<'JS'
const { utils, analysis } = require('@memlab/core');
(async () => {
  const heap = await utils.getSnapshotFromFile(process.argv[2], { buildNodeIdIndex: true });
  analysis.preparePathFinder(heap);
  console.log(heap.nodes.length, heap.nodes.get(0).retainedSize);
})();
JS

for file in typescript.heapsnapshot sessions.heapsnapshot; do
  for round in 1 2 3; do
    /usr/bin/time -f '%e s %M KiB' ./heapsnap summary "$file"
    /usr/bin/time -f '%e s %M KiB' target/release/heapcompare "$file"
    /usr/bin/time -f '%e s %M KiB' node --max-old-space-size=8192 mem.cjs "$file"
  done
done
```
