# Visibility and sensor coverage

Supply positions and directions in the same body-fixed frame. For ground
tracks, transform inertial states with the rotation at each epoch and pass
the resulting XYZ positions to ecef_to_geodetic. Observer origins use
longitude, latitude in degrees and height in metres. Look angles return
azimuth clockwise from north, elevation above the horizon (degrees)
and slant range. Azimuth at zenith and nadir is defined as zero.

For a triaxial body, axes are three positive semi-axis lengths. The origin
is its centre. Line of sight tests the closed segment against the interior.
Tangency is visible within a 2e-15 tolerance in normalized radius.
A segment to a light source gives a point-source eclipse test.

Ground intercepts return XYZ, or NaN triples on misses. For a circular
sensor, sample the cone edge at clock angles in [0, 2π). The half-angle
is in [0, π/2), in radians. A missed rim ray is clipped at the visible
limb in its meridian. The observer must be outside and the sensor axis
must hit the surface. Partial coverage with an off-body centre is rejected.
Samples form an open ring in clock order. Convert them to an appropriate
local plane before polygon operations.

Windows linearly interpolate a sampled scalar such as elevation, retaining
closed intervals at or above a threshold. They cannot detect an event
between samples that both lie on the same side of the threshold.

## Reusing an observer

`incantation.visibility.visible_batch(start, targets, axes, mut out)`
returns one byte per interleaved target triple. A byte of 1 means visible.
Invalid inputs return false and invalidate the destination.

The [filtered predicate](https://www.cs.cmu.edu/~quake/robust.html)
approach lets a cheap test decide clear cases. In unit-body coordinates,
let `p` be the observer, `d` the segment displacement, `l = d·d` and
`u = clamp(-p·d, 0, l)`. The closest point is `p + (u/l)d`. Expanding
its squared radius minus one and multiplying through by `l` gives
`(p·p − 1)l + u(2p·d + u)`.

Use this test only for lengths up to 64 and displacement lengths at least
1e-10. In that range, the individual terms after division by `l` have
magnitudes below 16,384. A conservative band of 1e-9 in squared radius
keeps cancellation near the limb and the surface tolerance on the original
scalar path. Coincident endpoints, extreme scales and uncertain results
all use that same fallback.

## Per-row observers and axes

`incantation.visibility.visible_rows(starts, targets, axes, mut out)`
accepts one triple or one triple per output for each input independently.
Use a [broadcast plan](broadcast.md) for higher ranks. Each byte is one
for visible or zero for blocked. The same near-contact fallback applies
as for `visible_batch`. Discard output on invalid input or a length mismatch.
