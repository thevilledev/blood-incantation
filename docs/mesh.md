# Indexed triangle surfaces

`incantation.mesh` works with indexed triangles in three dimensions. Each
face consists of three distinct zero-based `u32` vertex IDs. Adjacent faces
must use the same IDs for shared vertices. Repeated positions are allowed.
Malformed triples, out-of-range IDs and repeated IDs within a face return
`.None`. Vertex and face counts must each fit in `u32`.

## Connectivity

Call `topology(vertex_count, faces)` with a flat list of triangle indices.
The result owns its arrays. The algorithm sorts three sides per triangle,
then uses disjoint sets for edge-connected faces and vertex fans.

| Field | Meaning |
| --- | --- |
| `edges` | Flat pairs of vertex IDs, smaller ID first, sorted lexicographically |
| `edge_offsets`, `edge_faces` | For edge i, slice the sorted incident face IDs from offsets[i] up to offsets[i+1] |
| `edge_flags` | One code per edge as described below |
| `vertex_flags` | `NON_MANIFOLD` for an endpoint of a non-manifold edge or a vertex whose incident faces form disconnected fans, otherwise zero |
| `face_components` | Dense zero-based component numbers in order of first face |
| `loop_offsets`, `loop_vertices` | Simple boundary loops as slices of vertex IDs, with implicit closing edges |

Edge code zero means two faces traverse the edge in opposite directions.
`BOUNDARY` (1) means one face. `NON_MANIFOLD` (2) means at least three faces.
`WINDING_CONFLICT` (4) means two faces traverse the edge in the same direction.
A shared edge joins faces into one component regardless of its code.
Faces that share only a vertex can belong to distinct components.

A boundary component with degree two at every vertex gives one loop. Loops
start at the smallest vertex ID, visit the smaller adjacent ID first and
are ordered by their starting IDs. Flipping triangle winding leaves these
loops unchanged. Branches or open chains remain visible in the incidence
arrays and do not produce ambiguous loops. Connectivity alone cannot
establish geometric validity or outward orientation.

## Shading normals

Call `vertex_normals(vertices, faces)` with flat xyz triples of finite
`f64` coordinates of magnitude at most 1e60. The output has the same
layout. Each vertex receives the normalized sum of incident face cross
products, weighting by triangle area. Winding determines direction.
Zero-area faces contribute nothing. Unused vertices and zero sums return
the zero vector. Local scaling keeps small triangles usable even if their
unscaled area would underflow.

These are smooth rendering normals. Keep the angle-weighted pseudonormals
from `incantation.bvh.mesh_normals` for signed-distance queries.
