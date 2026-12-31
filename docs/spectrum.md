# Spectra and signal power

Use `incantation.spectrum` to measure a tone, track how power changes
over time or average out noise. For complex data, inverse transforms and
arbitrary lengths, use [fft](../pkg/fft).

```blood
test "read a 50 Hz tone" {
    let .Some(plan) = incantation.spectrum.Plan.new(1024, .Hann) else { assert false; return }
    let x: Vec<f64> = []
    for i: u64 in 0..1024 {
        x.push(0.7 * (std.f64.TAU * 50.0 * i.to_f64() / 1024.0).sin())
    }
    let .Some(a) = plan.amplitude(x) else { assert false; return }
    assert (a[50] - 0.7).abs() < 1e-12
}
```

A plan accepts power-of-two frame lengths N from 4 to 2²⁴ and a periodic
`.Rectangular`, `.Hann` or `.Blackman` window. Bin k corresponds to
k × rate / N Hz. Each frame has N/2 + 1 bins, including DC and Nyquist.
All methods return `.None` on nonfinite inputs or nonfinite spectral results.

* `amplitude(x)` requires exactly N real samples. It divides the DFT
  magnitude by the window sum and doubles the interior bins. This gives
  peak amplitude for an isolated, bin-centred sinusoid away from the
  edges. Off-bin tones spread across neighbouring bins.
* `spectrogram(x, hop, rate)` returns one-sided power spectral density
  in squared signal units per Hz. Each row starts at sample i × hop.
  Rows follow each other in one flat vector. Only complete frames count.
  Supply at least N samples, a positive hop in samples and a finite
  positive sample rate. The signal mean is retained.
* `welch(x, hop, rate)` computes the running arithmetic mean of those
  rows. For example, a 512-sample hop on 1024-sample frames gives 50%
  overlap. Multiply the sum of the bins by rate / N to recover the
  average window-weighted mean square.

For density, each squared DFT magnitude is divided by the product of
sample rate and the sum of squared window weights. Only interior bins
are doubled. Halving the transform length by packing odd and even
samples into one complex FFT saves work on each frame. Plans cache the
weights, permutations and roots. Each call reuses one scratch buffer
across frames. Processing F frames costs O(F N log N) time with O(N)
temporary storage. The full spectrogram stores O(F N) output values,
so prefer Welch for long recordings when time resolution is unnecessary.
