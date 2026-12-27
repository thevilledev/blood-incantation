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
