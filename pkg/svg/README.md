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
attachment and ligatures from the Latin or default language system. For script
layout, set `incantation.font.Options.script_layout` when loading a font.
A chunk can use implicit bidi ordering and Arabic joining, or simple
Devanagari syllables with half forms and pre-base i. Vertical text uses
Unicode orientation, vertical substitutions and font metrics where present.
For colour fonts decode the PNG records in `TextPaths.bitmaps` under the
caller's policy and supply each with `supply_bitmap` before rendering.

Explicit bidi controls, cross-span shaping, complex vertical runs,
stacked Arabic marks, reph, other Indic scripts, text references and
stretched or reversed text paths are unsupported. Contextual OpenType
features are incomplete. Curves use a
piecewise linear arc length and tangent. Decorations use run metrics and
may differ at span boundaries. Nested SVG percentage lengths in text use
the root viewport.

## Paint and effects

Call `apply_styles` before scanning and planning documents with embedded
stylesheets or conditional processing. It supports type, class, ID,
universal, child and descendant selectors, with English language selection.
It rejects CSS imports and unsupported selectors. Use `Images.add` to
supply decoded RGBA8 by tag offset and `render_assets` to paint the scene.

The renderer supports focal radial gradients, local pattern tiles,
HSL colours, markers, dashed and non-scaling strokes, paint order, blend
modes, isolation, basic transform origins and percentage opacity. Pattern
tiles use nearest sampling. Images use bilinear sampling.

The filter subset covers Gaussian blur, integer offsets, flood, merge and
colour matrices. It supports named results and SourceAlpha. Blur, offset
and merge operate on premultiplied device pixels. Separate primitive
subregions, arbitrary filter graphs, backdrop inputs and external sources
are unsupported. The application must check features before rendering.
