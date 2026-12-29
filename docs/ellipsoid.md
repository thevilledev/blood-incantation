# Ellipsoid coordinates and geodesics

Specify an ellipsoid as (semi-major axis in metres, flattening).
WGS84 uses (6378137, 1/298.257223563) and is the Python default.
Flattening can range from zero (sphere) to 0.02. Longitude comes
before latitude, in degrees. Heights are relative to the ellipsoid.
The inverse excludes points within a*f*(2-f)/(1-f) of the centre.
On the rotation axis longitude is zero. ENU and NED use a geodetic
origin, with local up along the ellipsoid normal. NED means north,
east, down in metres.

The [Vincenty equations](https://www.ngs.noaa.gov/PUBS_LIB/inverse.pdf)
return distance and initial azimuth clockwise from north in degrees.
Coincident endpoints give two zeros. Antipodal endpoints have no
unique bearing, and near-antipodal cases may fail to converge. Both
are reported as domain errors. Truncation error increases with flattening.
