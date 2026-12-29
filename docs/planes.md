# Plane fitting and point-cloud normals

`incantation.point_cloud` operates on flat `f64` triples in a Cartesian
frame. Use a common unit on all three axes. Repeated positions are separate
observations.

## Fitting one plane

`fit_plane(points)` returns a `Plane` containing the centroid, a unit
normal and the root mean squared perpendicular residual. The plane passes
through the centroid. A signed residual is the dot product of the normal
with the point minus the centroid.

The fit subtracts a local origin and scales the cloud before running centered
PCA with `incantation.linalg`. The least-variance principal axis gives the
normal. Its largest absolute component is positive, favoring x then y then z
when components agree within 64 binary64 machine epsilons. This is a
deterministic sign convention. It does not orient normals toward a sensor.

A fit requires at least three finite rows and a unique least-variance axis.
The gap between the two smallest principal standard deviations must exceed
64 binary64 machine epsilons times the largest standard deviation. Coincident
points, lines and isotropic clouds have no unique normal. They return
`.None`, as do malformed inputs or fits whose intermediate offsets overflow.

## Estimating local normals

`point_normals(points, k, mut normals, mut valid)` fits one plane per input
row. Reserve three doubles and one validity byte per row. Use `k >= 3`.
The nearest `min(k, n)` positions include the query position. Distance ties
use original row IDs. Repeated coordinates count separately.

The function builds one `incantation.kdtree.Tree` and reuses it across
queries. When every query uses all rows it fits one global plane instead.
Valid rows receive a unit normal and a 1 byte. Degenerate neighborhoods,
including clouds with fewer than three rows, receive a zero vector and
a 0 byte. Invalid lengths, a small k or nonfinite input return `false`
without modifying either output.
