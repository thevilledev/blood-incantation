# Analytic intersections and distances

Use one Cartesian frame. Line intersections use origin + t * direction.
A zero direction misses. For solids the two parameters describe the
closed interval inside the solid. Clip against [0, infinity) for a ray
and [0, 1] for a segment whose direction equals end minus start.
The ray bindings return the clipped pair or two NaNs for a miss.
Planes return a single t or NaN, including coplanar rays. Radii and
semi-axes must be positive. Box bounds are inclusive. These calculations
use double precision. Grazing and nearly parallel lines can be sensitive
to rounding. Use comparable length scales.

The planar segment binding returns two points. They coincide for a
single contact, delimit an overlap in lexicographic order, and are all
NaN for disjoint segments. Classification uses exact orientation signs.
Constructed intersection coordinates are rounded.
