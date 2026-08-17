# Prototype Instructions

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Durable visual feedback (2026-08-10): keep the light blue, white, mint, and restrained purple direction, but make glass read as low-alpha translucent sheets with silver rims, refraction, and clear depth. The business task cards must stay visually separated and use a centered 3D ring/folder arrangement instead of collapsing into one stack.

Durable glass correction (2026-08-13): the light reference needs optical thin glass, not a uniform translucent gradient. Preserve a brighter double silver-white rim than the interior, concentrated corner highlights, subtle opposing cyan/violet dispersion, restrained milky scattering, a sharp bottom refraction line, and a coherent card-shaped contact reflection. The selected card may use mint only as localized refraction and status color; never wash the full card in a green glow.

Durable content constraint (2026-08-12): preserve all existing business text, numbers, statuses, detail fields, AI suggestions, timeline labels, and interaction data exactly. Treat `C:\Users\ASUS\Documents\鍖婚櫌\缁煎悎缂磋垂鍙婂嚟璇佹暟瀛楀寲绠＄悊骞冲彴-棣栭〉-v3.png` as the exact composition source of truth. Future optimization should change presentation structure, spacing, typography, material, depth, and motion only unless the user explicitly authorizes content changes.

Durable task-deck correction (2026-08-14): the central task cards must have a CSS-level default 3D spread/folder arrangement and may not depend entirely on GSAP-applied transforms for separation. If animation is delayed, blocked, or screenshot capture happens at first paint, the cards must still render as visible separated thin sheets rather than a single stacked card.

Durable optical-material preference (2026-08-14): prioritize milky internal refraction, transmitted light, and fine silver-white edge highlights over generic translucent-card gradients. The central cards need readable contact shadows, restrained mirrored reflections, and a deep layered perspective. Keep the environment pale blue-white and ice-clear; apply mint as a localized selected-card glow and rim refraction, never as a full green card fill.
