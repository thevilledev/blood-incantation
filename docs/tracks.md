# Sample trajectories and find encounters

A track uses at least two strictly increasing timestamps and an aligned
array of Cartesian positions in 2D or 3D. Use one time origin, frame and
unit system. Times and coordinates are finite with magnitude at most
1e60. Interpolate linearly inside the sampled domain. Estimate velocity
and acceleration with a local quadratic through three consecutive points,
using one-sided triples at the ends. Two samples give a constant velocity.

Encounter queries accept distinct time grids and require a shared time
domain. They sweep the two grids together, minimizing separation on each
linear segment. A shared endpoint alone counts. The earliest minimizer
wins ties. Intervals are closed, with isolated contacts [t, t]. Adjacent
intervals are merged. These are geometric measurements on the piecewise
linear paths, so increase the sampling frequency for curved motion.
