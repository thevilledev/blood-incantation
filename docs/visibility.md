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
