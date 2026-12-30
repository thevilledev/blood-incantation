# Find files that change together

Build from the workspace root with Blood 0.0.28. The app uses native code
through Blood's Git package and the workspace grants for diff and walk.
The [model](cochange.md) is pure Blood.

```sh
blood pkg fetch
blood build cochange.main -o cochange
export PATH="$PWD:$PATH"
```

Run in a Git checkout with UTF-8 paths. Use repository-relative file names.

```sh
cochange related src/t_zset.c
cochange groups
cochange check --staged
cochange score --exclude CHANGELOG.md --exclude package-lock.json
```

- `related` takes one or more paths. It prints up to five other paths with
  their weighted score and raw count of shared changes summed over distinct
  seeds. One commit touching two seeds and a candidate counts twice.
- `check --staged` uses the index diff against HEAD as seeds, including
  staged deletions. It omits all staged paths from suggestions. Empty output
  means there are no suggestions. Resolve index conflicts before checking.
- `groups` prints a JSON array for each multi-file Leiden community
  (minimum edge weight 0.5, resolution 1, seed 42).
- All commands accept repeated `--exclude` arguments. Each matches a whole
  path or a slash-delimited suffix, so a basename matches at any depth.

Each run walks HEAD history newest first, skipping merges, shallow
boundaries and changes outside 2–30 paths. A root commit compares against
an empty tree. Blood's tree diff gives separate paths for adds and deletes.
Only tracked files present in the checkout can be suggested. Old names
lose their history after a rename. Exclusions and the current-file filter
apply before weighting, and at least two paths must survive. The CLI warns
on shallow history or fewer than ten usable commits.

## Git index compatibility

All four commands need a full Git index. Blood 0.0.28 rejects split
(`link`) and sparse-directory (`sdir`) indexes. The CLI reports the
format on stderr and exits with status 2. To retry in the same checkout,
run the command for your format.

- For a split index, run `git update-index --no-split-index`.
- For a sparse index, run `git sparse-checkout reapply --no-sparse-index`.
  This keeps sparse checkout enabled. Only files present in the working
  tree can be suggested.

## Measured results

`score` holds out the newest 10% of usable commits, rounded down. In each
held-out commit with at least two files seen during training, it asks once
per known file whether the top five include another file from the commit.
The baseline picks the five most frequent training files excluding the
query. Both rankings break ties by lexicographic path order. The
current checkout determines which paths participate, so results depend on
which files survived and can change with local deletions.

Run `cochange score` without exclusions in clean, full clones at these revisions.

| Repository | Commits | Usable | Held out | Top five | Busiest five |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Redis](https://github.com/redis/redis/commit/a69622cf9) | 13,529 | 3,579 | 357 | 1,063/1,380 (77.0%) | 811/1,380 (58.8%) |
| [Flask](https://github.com/pallets/flask/commit/49943b5a) | 5,566 | 714 | 71 | 202/262 (77.1%) | 127/262 (48.5%) |

These two repositories give examples of the metric. Run it on your own
history to see how much the model improves on the baseline.
