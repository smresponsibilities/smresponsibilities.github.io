# Clickless desktop lab

Standalone local browser simulation at `/clickless/`, linked from the project catalog and case study and explicitly included in the sitemap. The desktop is Wayland-inspired, not a native compositor or a claim of Wayland support. Dense grid mapping and nested minimum sizes follow Clickless `configs/grid.toml` and `crates/clickless-core/src/grid.rs`. Free movement uses keyboard-repeat steps rather than native acceleration; right click is illustrative only. No native input, analytics, tracking, network calls, or external assets. Browser focus scopes capture; blur, Escape and Tab release control. Touch can select labels.

## Handoff

Built desktop lab, three local tasks, grid model, touch selection, scoped capture, source links, sitemap and model regression tests. Run `node --test tests/clickless-model.test.mjs`; full Astro build and real browser validation remain release gates. After review, use the canonical page for directory profiles, a short keyboard-only screencast, and relevant community posts after checking their rules; measure search impressions and outbound source clicks separately from bot downloads.
