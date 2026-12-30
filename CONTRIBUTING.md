# Contributing

Install Blood 0.0.28 and use Clang 16 or newer. Set `BLOOD_CC` to the Clang
executable if the system compiler is older.

```sh
curl -fsSLO https://raw.githubusercontent.com/anomalyco/blood/v0.0.28/tools/install/install.sh
sh install.sh --version 0.0.28
export PATH="$HOME/.blood/bin:$PATH"
blood pkg fetch
blood check
blood lint
blood test
blood build bench.main -o bench
./bench
```

Run from the workspace root. During development, use `blood test pkg/graph`
with the directory of the package you changed. Keep tests in sibling
`*_tests.blood` files. Include a small reference case and exercise invalid
inputs and boundary conditions. For performance changes, record the machine,
input sizes and repeated timings. See [Benchmarks](docs/benchmarks.md).
