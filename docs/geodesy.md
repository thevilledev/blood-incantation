# Geographic coordinates and planar clipping

Use `incantation.geodesy.LonLat` for WGS84 longitude then latitude in degrees.
Longitude must be in [−180, 180]. Both ends are accepted. There is no
implicit wrapping. Latitude must be in [−90, 90]. All heights and Cartesian
coordinates use metres.

## Map tiles

`mercator` and `inverse_mercator` follow [PROJ Web Mercator](https://proj.org/en/stable/operations/projections/webmerc.html)
with the WGS84 semi-major axis. They accept only the square tile world,
up to ±85.0511287798066° in latitude. Out-of-domain inputs return `.None`.
Projected distances are distorted away from the equator. Use a suitable
local projection for ground distances or area measurements.

`tile_bounds(z, x, y)` gives west, south, east and north in projected metres
for [XYZ tiles](https://wiki.openstreetmap.org/wiki/Slippy_map_tilenames).
Zoom runs from 0 to 30. The top-left tile has address (0, 0) at each zoom.
The last column touches the first column across the date line.

Use `split_antimeridian(a, b)` before projection to keep a short crossing
from spanning the whole map. The two parts meet at ±180° at the same
linearly interpolated latitude. This is a straight line in degrees. Project
each part and call `incantation.geometry.clip_segment` on its tile rectangle.
The clipper preserves direction and retains corner contacts as points.
`segment_intersection` distinguishes disjoint segments, a single intersection
and collinear overlap. Orientation signs are exact within the planar limits.
Computed intersection coordinates and clipped endpoints are approximate.

## Local scenes

`ecef(position, height)` uses [WGS84](https://epsg.io/7030-ellipsoid)
ellipsoidal height. Use `Frame.new(origin, height)` once and pass ECEF
coordinates to `frame.to_enu` to translate and rotate them into a
[local east, north, up frame](https://proj.org/en/stable/operations/conversions/topocentric.html).
The local up axis is normal to the ellipsoid at the origin.
