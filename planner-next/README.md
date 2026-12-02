# Guided P4P constructor - separate concept

Published separately at `/planner-next/` so the previous `/planner/` prototype stays available for comparison. Vanilla browser modules and existing brand assets. No build or server required.

## User path

1. Owner: enter area and indoor/land mode, then see two starting compositions. Exact width/depth and unknown height can be refined without silently changing geometry when selecting a composition.
2. Investor: compare sports-focused and café club composition on the same footprint, inspect totals and export a printable brief. Financial projections are intentionally not fabricated.
3. Visitor: the result checks whether reception, changing, WC, courts and café zones exist. This does not establish actual circulation or accessibility.

These are simulated role walkthroughs, not interviews or user research.

## Direct interaction

Counts have explicit plus/minus buttons. Addition first tries both orientations; if no safe space exists, the object is still added for manual placement with persistent feedback and collision highlighting. Footprint is never silently enlarged. Both volume and top views support pointer drag. Exact geometry remains schematic.

Local storage key `p4p-guided-builder-v1` is separate from the previous prototype. Export/import accepts version 1. Height defaults to unknown. Court module and clearance assumptions are displayed in validation details. Final view/PDF retains invalid-object highlighting.

## Astra references

Actually inspected interactive previews:
- https://astra-ui.com/web-embed/stepper - current/completed step states and progressive disclosure.
- https://astra-ui.com/web-embed/drag-stepper - separate minus/plus controls around the current count.

Astra catalog reported entitled access, but `astra_install_item` returned `not_found` for both selected components. No source component was installed or copied. This implementation adapts the observed interaction patterns to vanilla JS and the P4P brand. Motion uses short feedback transitions and respects reduced motion.

## Verification

`node --test planner-next/model.test.mjs planner-next/starter.test.mjs planner-next/placement.test.mjs`

Browser scenarios and screenshots are in the parent workspace `output/playwright/planner-next/` (not published). Tests include all catalog types, crowded and tiny footprints, 2D/volume movement, repeated keyboard actions, concepts, dimensions, local persistence, JSON round-trip, print and responsive layouts. Test browsers close in finally.

## Detail refinement

All catalog types have distinct fitted furniture/symbols. Court line positions use the FIP 2026 diagram (service lines 6.95 m from the net, central line extension 0.2 m): https://www.padelfip.com/wp-content/uploads/2025/12/FIP_Rules-of-Padel.pdf . Heights, room fittings and enclosures remain schematic.

Object inspection includes a large isolated preview, actual area/dimensions, optional precise coordinates and focus-on-plan. The canvas supports 100–300% zoom, background pan and reset; keyboard movement works in either view. Selection is blue, conflicts red. Issue rows link to affected objects or height input. Catalog area reflects resized instances.

Changed browser entry assets use a version query in index.html and the scene import to avoid stale CSS/JS after publication. Bump these together when modifying the entry/scene assets again.
