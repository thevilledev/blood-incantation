# Broadcasting fixed-width items

Use `incantation.broadcast.plan(shapes, sizes)` to match row-major buffers
without copying repeated items. Supply the number of items in each buffer
in `sizes`. Concatenate the batch shapes in operand order, padding shorter
shapes on the left with ones. Exclude axes internal to an item, such as the
rows and columns of a matrix.

For example, `plan([2,1, 1,3], [2,3])` pairs two matrices with three
points. The six output rows use matrix indices 0, 0, 0, 1, 1, 1 and
point indices 0, 1, 2, 0, 1, 2.

- An axis of length one repeats across the other operands. Other lengths
  must agree, including zero. A scalar has one item and no batch axes.
- The result is absent for inconsistent shapes, buffer sizes or an
  overflowing product. A valid empty batch has `count == 0`.
- For `row < count`, `offset(field, row)` returns a zero-based source item
  index. For a positive remaining chunk length, `span(row, remaining)`
  gives the number of rows that can run together without crossing a
  discontinuity. For that many rows `n`, `range(field, row, n)` returns
  a half-open source range of one repeated item or `n` consecutive items.
  Field indices follow the order of `sizes`.
- Multiply the returned indices by the item width when slicing a flat
  buffer. Workers can begin at any output row. The plan stores only the
  axis lengths and strides, so its storage scales with rank and operand
  count.
