# SVG rendering

Use `probe_svg_viewport` and check the requested surface against your image
limits before rendering. For text, call `plan_text` with the viewport's user
dimensions and the same resource options. Resolve its family requests in
the application. Pass a slice of loaded fonts and a callback selecting a
face index for each request and Unicode scalar to `outline_text`. Returning
`.None` reports the missing family. Pass those paths to `render_text`.

The renderer uses local contours for fill, stroke, clipping and masking.
Text supports horizontal runs, nested spans, absolute and relative lists,
rotation, spacing, anchors, baseline adjustments, length adjustment, basic
decoration and local text paths. Font selection never opens files here.
The surface-only API has no font collection and omits text. Use a feature
scan in the caller if unsupported content must produce an error.

The font package applies horizontal OpenType pair adjustments, mark-to-base
attachment and ligatures from the Latin or default language system. Complex
scripts, bidirectional and vertical layout, colour emoji, text references
and stretched or reversed text paths are unsupported. Curves use a
piecewise linear arc length and tangent. Decorations use run metrics and
may differ at span boundaries. Nested SVG percentage lengths in text use
the root viewport.
