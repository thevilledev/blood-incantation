# Packed f32 projection

`incantation.ptx` generates a NUL-terminated PTX 7.0 module for NVIDIA
sm_75 and newer. The caller loads it once and owns the CUDA context,
device memory, transfers and synchronization.

```blood
let module = incantation.ptx.projection_ptx()
let plan = incantation.ptx.Projection.new(35, 768, 1024)?
let packed = plan.pack(weights)?
let args = plan.params(x_ptr, packed_ptr, bias_ptr, output_ptr)
```

The kernel computes `Y = X Wᵀ + bias`, with one f32 fused multiply-add per
input in ascending order, starting at the bias or zero. X and Y are row-major.
Pass row-major W of shape [outputs, inputs] to `pack` once and reuse the
result for any row count. For already packed weights the required layout
is [outputs / 16, inputs, 16], with the channel lane contiguous.

All dimensions must be positive. Inputs must be divisible by 4 and outputs
by 64. Each block covers 32 rows and 64 outputs with a masked final row tile.
`Projection.new` rejects more than 65,535 row tiles or more than 2³² elements
in any matrix.

1. Allocate 16-byte aligned device buffers of at least `input_len`,
   `weight_len`, `bias_len` and `output_len` **f32 elements**. Use a separate
   output buffer. For zero bias skip the bias allocation and pass address 0.
2. Upload X, packed W and optional bias. Copy the seven little-endian u64
   words returned by `params` to the module global `params` (56 bytes).
   They encode the four device addresses followed by rows, inputs and outputs.
3. Launch `project` with no kernel arguments, grid (grid_x, grid_y, 1)
   and block (threads, 1, 1). Serialize parameter uploads and launches for
   each module instance on one stream because they share the global.

Adapted from [blood-brand's projection generator](https://github.com/thevilledev/blood-brand/blob/48950d84f426a24354c72c15643623e28ceb4170/pkg/vision/ptx.blood#L3-L86).

## Single-token decoding

`decode_ptx()` returns a separate NUL-terminated sm_75 module. Each entry uses
ordinary PTX parameters. Pass device pointers as u64 and dimensions as u32.
Use only the X dimension of the grid and block. The caller supplies exact
launch sizes and live, naturally aligned storage. Kernels omit tail checks.

| Entry and ordered arguments | Launch |
| --- | --- |
| `embedding(row, out)` | One thread per f16 element. Converts one selected row to f32. |
| `gemv(x, weights, out, width)` | One warp per output, whole warps per block. Row-major f16 weights, f32 input and accumulation. |
| `rmsnorm(x, scale, out, width, epsilon)` | One 32-thread block per row. Shared scale vector of length width and positive f32 epsilon. |
| `rope(x, angles, out)` | One 64-thread block per 128-wide head. Angles contain 64 cosines followed by 64 sines for this position. |
| `cached_attention(q, keys, values, out, count, group_size, stride_bytes)` | One 32-thread block per 128-wide query head. Online softmax over the supplied prefix. |
| `residual(left, right, out)`, `swiglu(gate, up, out)` | One thread per element. Addition and SiLU(gate) times up respectively. |
| `argmax(logits, out, count)` | One 32-thread block. Returns the first maximal index as a u32. |

Unless specified, arrays are contiguous f32. Use positive dimensions with
32-bit element indices. GEMV and RMSNorm widths and the argmax count must
be multiples of 32 below 2³² − 32. Inputs must be finite. Pointwise, RoPE
and RMSNorm outputs may exactly alias the input. Use disjoint outputs elsewhere.

Store keys and values in separate [positions, KV heads, 128] arrays. For
position t, direct the value GEMV and normalized key RoPE outputs into row t.
Launch attention with both cache bases, count t + 1, group_size equal to the
integer ratio of query to KV heads, and stride_bytes equal to KV heads × 512.
Require a positive exact ratio, sufficient cache capacity and a stride fitting
u32. Queries use the same rotary position as the new keys. Order the writes
before attention on the same stream or with events.
