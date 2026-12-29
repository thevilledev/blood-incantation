# Affine transforms and rotations

Use row-major affine matrices of shape (2, 3) or (3, 4), with translation
in the last column. A rigid transform uses an orthonormal rotation for
the linear part. Matrices act on column vectors. Composition applies the
right operand first. Only points receive translation. The inverse rejects
zero pivots and nonfinite results. Near-singular matrices may lose accuracy.

Quaternions use (x, y, z, w), right-handed active rotation and nonzero
norm. Both signs represent the same rotation. Interpolation follows the
shorter arc, with a normalized linear limit for nearly equal rotations.

## Batch conventions

For the fixed-width functions below, and others using this convention,
pack each input item consecutively into one row. Pass (rows, out, info)
as the usual pointer and element-count pairs, with 8 unsigned 64-bit info slots.
Inputs must be finite. Success (1) sets info[0] to the row count.
A short output (-6) reports the required number of doubles. A malformed
input (-1), nonfinite input (-2, flat position), or domain failure
(-3, row number) leaves output untouched. Python raises ValueError.

## Applying one matrix repeatedly

`incantation.transform.apply_batch(matrix, src, vector, mut out)` takes one
matrix and interleaved pairs or triples. The output must match the input
length. A true `vector` flag ignores translation. Each row accumulates terms
in the same order as `apply`, including the initial translation or positive
zero. Discard the destination if the function returns false.

## Per-row matrices and points

Use `apply_rows(dim, matrices, src, vector, mut out)` for pairs or triples.
The output length divided by `dim` defines the row count. The matrices
and coordinates can independently hold one item or one item per row.
The layout and failure rules match `apply_batch`, including validation
of the translation when applying a vector. To evaluate an outer product,
pass each [broadcast span](broadcast.md) as a separate call.
