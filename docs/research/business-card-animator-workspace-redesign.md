# Business Card Animator: workspace redesign and URL migration

## Research and applied decisions

- Adobe Spectrum [application frame](https://spectrum.adobe.com/page/application-frame/), [attention hierarchy](https://spectrum.adobe.com/foundations/composition/attention-hierarchy), [design tokens](https://spectrum.adobe.com/foundations/design-data/design-tokens): keep a distinct canvas and inspector; use a small type and spacing scale; reserve color for action.
- [Figma UI3 design process](https://www.figma.com/blog/behind-our-redesign-ui3/): give the artwork most of the desktop width, keep transport controls adjacent, avoid unstable hover-only panels.
- [Linear redesign](https://linear.app/now/how-we-redesigned-the-linear-ui): reduce visual chrome and align controls; compact header and joined editor instead of floating dashboard cards.
- [Carbon UI shell right panel](https://www.carbondesignsystem.com/building-blocks/core/components/ui-shell-right-panel/specifications): consistent inspector width, restrained dividers and predictable controls.
- [GOV.UK upload](https://design-system.service.gov.uk/components/file-upload/) and [buttons](https://design-system.service.gov.uk/components/button/): explicit file input and drag target, one primary action, preserve validation and keyboard focus.
- [Apple layout guidance](https://developer.apple.com/design/human-interface-guidelines/layout), [NN/g progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/): advanced controls remain in disclosure; mobile canvas and inspector stack; interactive elements at least 44px high on mobile.
- [Squoosh](https://github.com/GoogleChromeLabs/squoosh): reference for a browser-local, artifact-led utility, not a source of copied UI.

## Design decisions

Original compact Business Card Animator wordmark, warm neutral workspace with paper-white controls, forest-green primary action, left canvas and 344px inspector. No gradients, oversized headline, rounded panel grid or decorative badges. Native controls and semantic HTML retained. Existing crop and export implementations unchanged except copy URL and GIF-only action emphasis. Mobile stacks the workspace and inspector. The website is independent of LinkedIn.

## Migration

New canonical: https://shivammahajan.com/linkedin-business-card-animation/. Existing /card-flip/ is a static HTML refresh and JavaScript redirect (HTTP 200 on GitHub Pages, not an HTTP 301). Old route is noindex, points canonically to the new URL, and is excluded from the sitemap. Only the unindexed legacy redirect remains; obsolete implementation assets have been removed. Canonical, social tags, structured data, copied link, guide, projects index, sitemap and deployment checks updated. Explicit redirect regression added; no canonical audit disabled on the new landing page.

## Verification

The existing Chromium test now targets the new URL, checks canvas layout, and runs in the deployment build. Screenshots are collected as a workflow artifact. Consult the exact commit's build and deployment run before claiming success. Physical Safari and actual LinkedIn posting remain outside automated coverage.
