# blood-incantation

Read CONTRIBUTING.md and the installed Blood 0.0.25 skill under
`~/.blood/toolchains/v0.0.25/share/skill/` before editing Blood code.

- Run `blood pkg fetch` from the root to fetch locked dependencies.
- Keep each library in `pkg/<name>` with namespace `incantation.<name>`, explicit visibility and `caps: []`.
- Put benchmarks in `apps/bench`. Keep timing thresholds out of tests.
- Run `blood check`, `blood lint`, `blood test` and build the benchmark before submitting.
- Use Conventional Commits scoped to the affected package.
