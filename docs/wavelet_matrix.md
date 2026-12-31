# Range queries and median filtering

`incantation.wavelet_matrix.Index` stores a static sequence of finite
`f64` samples. Use one index for many overlapping windows or changing
thresholds. For one median of a short series, sorting a copy usually
needs less setup.

```blood
test "reject a spike without padding the signal" {
    let .Some(index) = incantation.wavelet_matrix.Index.new(
        [2.0, 3.0, 90.0, 3.0, 1.0]
    ) else { assert false; return }

    // Sorted samples in [1, 5) are 1, 3, 3, 90.
    assert (index.kth(1, 5, 2) ?? 0.0) == 3.0
    assert (index.count_less(1, 5, 3.0) ?? 0) == 1

    let .Some(smoothed) = index.median_filter(3) else { assert false; return }
    assert smoothed.len() == 3
    for value in smoothed { assert value == 3.0 }
}
```

## Boundaries

* `Index.new(input)` accepts empty input and returns `.None` if any
  sample is infinite or NaN. The index owns its data. `len()` counts
  all samples, including duplicates. Signed zeros compare equal.
* `kth(start, end, k)` selects rank `k` in the half-open interval
  `[start, end)`. Rank zero is the minimum and duplicates occupy
  separate ranks. An empty interval or an invalid rank gives `.None`.
* `count_less(start, end, x)` counts samples strictly below `x` over
  the same interval. Empty intervals give `.Some(0)`. The threshold
  must be finite. Both queries reject reversed or out-of-bounds intervals.
* `median_filter(width)` averages the two middle values for even widths.
  Output sample `i` uses input interval `[i, i + width)`. The first
  and last windows fit entirely inside the signal. A width from one
  through `len()` gives `len() - width + 1` results. Other widths
  give `.None`.

## How the index works

The sorted distinct values assign each sample an integer code. For each
code bit, going from most to least significant, a level records the bits
in the current sample order. A stable partition puts all zero bits before
all one bits for the next level. Each group preserves the relative order
of its samples, so a query range maps to a contiguous slice in each group.

Each 64-bit word has a prefix count of the ones before it. The prefix
plus one masked population count gives the number of ones up to either
endpoint. At each level, `kth` chooses the group containing the target
rank. When the threshold code has a one bit, `count_less` adds the
entire zero group within the range before descending into the one group.

For `n` samples with `d` distinct values there are `b = ceil(log2 d)`
levels, zero for empty or constant input. Building takes
`O(n (1 + b))` time with a fixed-width radix sort and `O(n)` temporary
space. Each level stores `floor(n / 64) + 1` pairs of 64-bit words.
The extra word handles an endpoint exactly on a word boundary. The
index also stores the `d` sorted values. Each point query takes
`O(1 + b)` time without allocating. The filter uses one query per
odd-width window and two per even-width window, allocating only the
output vector.
