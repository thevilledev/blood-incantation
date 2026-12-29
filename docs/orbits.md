# Two-body orbits and frames

Use a right-handed, body-centred inertial frame. Each state holds
(x, y, z, vx, vy, vz) at a known epoch. Pass elapsed time from that
epoch and a positive gravitational parameter in length³/time². The
caller chooses consistent units and time scale. There is no implicit
Earth model, time conversion, drag or perturbation.

The element order is semi-latus rectum p, eccentricity e, inclination,
ascending node longitude, argument of periapsis and true anomaly. Angles
are radians. Use p = a*(1−e²) for nonparabolic conics. Equatorial states
use node zero, circular states use argument zero (threshold 1e-14).
Apsides are centre distances. The apoapsis is infinite for e >= 1.

Propagation uses the [universal Kepler equation](https://orbital-mechanics.space/time-since-periapsis-and-keplers-equation/universal-variables/)
with a bracketed solve, series near the parabolic limit, and period
reduction for elliptic motion. Degenerate radial states, invalid elements
and failed solves are rejected. Numerical errors grow near collisions
and for very long propagation times. Check conservation for your scales.

The RTN matrix maps relative inertial vectors to radial, transverse
and normal components. The body-fixed transformation assumes a common
origin and a rotation around +Z. Supply the rotation angle and angular
rate at the state epoch. Both position and velocity are transformed,
including the angular-rate term. No Earth-orientation data are inferred.

## Reusing an initial state

Call `incantation.orbit.prepare(rv, mu)` once. The returned `Propagator`
owns the initial position and velocity, their normalized values, and the
orbit's time and length scales. Each `plan.at(dt, mut out)` writes six
components. Times are relative to the same epoch and may be negative,
repeated or out of order. An invalid initial state returns `.None`.
A failed sample returns `false`. Check this before reading its output.

[Wisdom and Hernandez](https://arxiv.org/abs/1508.02699) discuss reducing
the cost of universal-variable propagation. [Tommasini and Olivieri](https://www.aanda.org/articles/aa/pdf/2022/02/aa41423-21.pdf)
explore amortizing setup over many Kepler solutions. Here each sample
retains the original equation and its rounded bisection sequence.

For a well-conditioned ellipse the solver can predict when the next
Newton proposal will fail the existing 10% guard. In normalized units, for
`|1 − α| ≤ 1/8` and `|radial| ≤ 1/8`, the first derivative is bounded below
by `1 − |radial|/√α − 2|1 − α|/α > 0.58`. The absolute second derivative
is bounded above by `|radial| + |1 − α|/√α < 0.26`. The solver uses these
bounds to skip redundant equation evaluations while still rounding every
midpoint. It evaluates the final steps directly. Other conics and wider
brackets use the general safeguarded solver.

## Short, dense arcs

For at least 32 closely spaced times on a mild ellipse, call
`plan.try_dense(times, mut out)` with six doubles per time. The optional
`plan.dense_candidate(times)` hint samples three windows to avoid wasted
work on sparse grids. Always check the return value of `try_dense`.
If it returns false, discard the output and use smaller blocks or
`plan.at`. Use `at` directly for reproducibility across sample groupings.

Use `plan.dense_prefix(times, mut out)` to shrink a rejected block.
It returns the number of accepted rows. On zero, solve up to 32 rows
with `at` before retrying on the remaining times.

Each block solves its middle sample independently. For offsets within
1/128 of the initial dynamical time, the Taylor polynomial has degree
seven. For wider blocks up to 0.08 dynamical times it has degree 15.
The kernel checks all offsets and solves the farthest offset
independently. A component discrepancy there above 5 × 10⁻¹⁴ times the
initial radius or characteristic speed triggers a retry. This check is
a guard at one sample. Errors at every row are tested separately against
independent solves. For background on Taylor methods in astrodynamics,
see [Biscani and Izzo](https://arxiv.org/abs/2105.00800).
