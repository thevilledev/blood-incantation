# Interpolation and scalar roots

Linear and cubic Hermite interpolation accept a unit-interval parameter
and allow extrapolation. For Hermite, scale physical derivatives by the
interval length. The natural cubic spline sets both end curvatures to zero
and requires strictly increasing finite knots. Queries must lie in bounds.

Use `incantation.roots.bisect` with a continuous function, or `solve`
with a value and derivative. A Newton step that leaves the guarded
bracket falls back to bisection. Endpoints are included. The absolute
tolerance applies to x and the maximum iteration count is 192.
