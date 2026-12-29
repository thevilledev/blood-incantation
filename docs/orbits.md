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
