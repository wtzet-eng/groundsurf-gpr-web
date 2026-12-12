# GroundSurf — shared visual direction
Reference: Hydro H1.1 desktop interface, reviewed by the user on 2026-12-12.
Keep scientific content central; controls should be calm, legible and subordinate to the scientific workspace.

## Colour tokens
Dark: background #212121; panel #292929; field #303030; control #383838; text #eeeeee; muted #c4c4c4; outline #a0a0a0; selection #345467 with white text; focus #8ac6de.
Light: background #f5f5f5; panel and field #ffffff; control #e6e6e6; text #222222; muted #555555; outline #767676; selection #d1e5ef with #172d39 text; focus #236b8d.
Use thin, clear outlines rather than heavy shadows or gratuitous colours. Specify text and background together in every widget state, including active, selected, focused, readonly and disabled. Aim for at least 4.5:1 text contrast (including normal labels and editable data); preserve scientific colour scales independently from UI palette.

## Layout
A simple title and compact top bar, a short sequence of scientific workflow steps, contextual controls to one side and a generous visualisation area. Reveal advanced controls only when needed. Use consistent labels, physical units, visible focus, and comfortable spacing. Keep existing specialist functionality and manual workflows; do not make all scientific tools identical.

## Adoption
Apply first to Hydro as a verified reference. Then inspect Studio, Thermal, GPR, Seismic, Site Intelligence and Connector independently. Adapt the same tokens to each native/web framework, respect accessibility and host QGIS themes, and test dark/light, keyboard, small-screen layout and existing scientific workflows. Stage separate changes; never overwrite existing releases merely to unify styling.
