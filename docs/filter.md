# Causal FIR and IIR filters

A filter combines the current sample with earlier inputs and, for an IIR
filter, earlier outputs. A two-sample moving average gives equal weight
to the current and previous sample. With zero initial conditions, the
first output is half of the first input.

```blood
test "moving average across block boundaries" {
    let .Some(plan) = incantation.filter.Plan.new([0.5, 0.5], [1.0]) else { assert false; return }
    let .Some((gain, phase)) = plan.response([0.0, std.f64.PI]) else { assert false; return }
    assert gain[0] == 1.0 && gain[1] == 0.0
    assert phase[0] == 0.0

    let stream = incantation.filter.Stream.new(move plan)
    let .Some(first) = stream.process([2.0, 4.0]) else { assert false; return }
    let .Some(next) = stream.process([8.0]) else { assert false; return }
    assert first == [1.0, 3.0] && next == [6.0]
}
```

## Choosing coefficients

`Plan.new(b, a)` takes the feedforward and feedback coefficients in order
of increasing delay. Both lists must be nonempty and finite. The plan divides
every coefficient by `a[0]`, which must be nonzero. The difference equation
before normalization is

```text
a[0] y[t] = sum over k >= 0 of b[k] x[t-k]
          - sum over k >= 1 of a[k] y[t-k]
```

Use `a = [1.0]` for an FIR filter. For exponential smoothing, try `b = [0.25]`
and `a = [1.0, -0.75]`. Each output equals one quarter of the input plus
three quarters of the preceding output. Try an impulse followed by zeros and
observe the decay. Choosing feedback coefficients is up to the caller.
The plan checks finite arithmetic but does not check stability. For
high-order IIR filters, cascading several second-order sections can reduce
sensitivity to coefficient rounding.

## Processing samples

- `plan.filter(x)` starts at rest every time and gives one output per input.
  To see the FIR tail, append `plan.order()` zeros to your signal.
- `Stream.new(move plan)` starts a stream at rest. `stream.process(x)`
  retains the delay values for the next block. `stream.reset()` clears them.
- `stream.process_into(x, mut output)` performs no heap allocations and
  requires equal input and output lengths. On failure it returns `false`.
  Discard the buffer in that case. Both streaming methods preserve the last
  successful state on failure.
- Empty sample blocks are valid. Nonfinite inputs, outputs, delays or
  normalized coefficients fail with `.None` in the option-returning methods.

The transposed direct form II kernel keeps first-order and biquad delays
in registers and updates longer delay lines four values at a time with
SIMD fused multiply-add. For order D = max(length of a, length of b) − 1,
processing N samples uses O((N + 1)(D + 1)) time and O(D + 1) working
storage beyond the output. The stream reserves a second delay buffer
to preserve state on error.

## Frequency response

`plan.response(omega)` returns a pair of vectors in input order. The first
is linear magnitude and the second is principal phase in radians from −π to π.
Convert a frequency f in Hz to 2π f / sample rate radians per sample.
For example, the moving average passes a constant unchanged and rejects
alternating positive and negative samples at π radians per sample.

Complex Horner evaluation computes B(z⁻¹) / A(z⁻¹) at z⁻¹ = exp(−iω).
Each frequency costs O(D + 1) time and constant scratch space. An exact
numerator zero gets phase zero by convention. A zero denominator, a
nonfinite frequency or nonfinite arithmetic returns `.None` for the whole
request. The calculation uses exact unit-circle coordinates at 0, ±π/2,
±π and ±2π. Near other zeros or poles, rounding can materially affect the
answer. A frequency response by itself does not establish stability.
