# LinkedIn Business Card Animator launch report

December 3, 2026. This report covers the public tool, search positioning and launch copy. The media from this run uses fictional art. The attached LinkedIn export supplied writing context, with no card artwork or post-level engagement metrics.

## Release and product decisions

LinkedIn Business Card Animator is the final public product name. The landing page takes two existing screenshots and exports an animation. The guide covers capture, framing and what to attach to a post. The two pages target different stages of the same task.

- Tool canonical: https://shivammahajan.com/linkedin-business-card-animation/
- Instructional article: https://shivammahajan.com/blog/how-to-animate-linkedin-business-card/
- Fictional 1200 × 630 Open Graph image: https://shivammahajan.com/linkedin-business-card-animation/share.png
- The final descriptive canonical URL supersedes the prototype URL. The legacy URL is an unindexed HTML refresh with a fallback link, not an HTTP 301.
- The prototype used a fixed 800 × 500 face, a 160-strip perspective approximation and fixed-width GIF LZW. The replacement keeps a small Canvas 2D renderer, uses the front face’s crop ratio for the outer card, coalesces stationary GIF frames, and adds a native recording path. CSS 3D would simplify the visual preview but would require a second renderer for export. WebGL would give texture sampling in one pass at the cost of more GPU-specific behavior. The measured fixture outputs did not justify adding a 3D dependency.
- Browser video uses MediaRecorder with an H.264 MP4 MIME type if supported, or VP8 WebM if supported. The exported file’s container signature is checked. Recording happens in real time. WebCodecs and a muxer could provide deterministic offline frame timing, but production compatibility and bundle cost would need a separate check. FFmpeg is used to inspect exports offline, with no ffmpeg.wasm download on the site.
- The application keeps image bytes and settings in the current page. Nothing is posted to a server or saved in browser storage. The public page uses local CSS and modules without the parent layout’s deferred analytics. The normal editorial guide retains the site layout. Canvas output does not copy incoming EXIF metadata. The application still renders the contact details or QR codes visible in the pixels, so the uploader should review both crop selections.
- The page asks users to confirm a conservative crop suggestion. Each side can be trimmed manually. Crops keep their own proportions. If their shapes differ, the reverse fits inside the front’s physical card dimensions, with a notice before export. There is no promise of HEIC decoding. The file picker reports a PNG or JPEG fallback on a decoding failure.
- Classic flip pauses on the front and back. Continuous spin is available as an alternative. Front and Back controls, timeline scrubbing, and reduced-motion mode allow manual inspection. Square, 4:5, and 9:16 canvases work with both exports. GIF uses at most a 640 or 800 pixel width and bounds the frame budget against LinkedIn’s stated GIF pixel limit. Video uses 1080 pixel width and targets 24 fps. Browser capture can deliver fewer frames under load.
- Anonymous product events are a future option if there is an approved privacy-conscious collection path. Start with format, success/failure and coarse duration. The current tool does not collect analytics. Avoid filenames, upload dimensions tied to users, session replay and card data.

## Search intent and names

The results included mature generic tools and a recent two-sided MP4 template. The niche is the workflow around a LinkedIn card screenshot, including crop review, face holds and the right export format. This is evidence of product fit, not measured search volume or proof of a first mover.

| Order | Candidate | Reason |
| --- | --- | --- |
| 1 | `/linkedin-business-card-animation/` | Selected final canonical route: explicit product and search intent. |
| 2 | Legacy short URL | Retained solely as an unindexed static compatibility redirect. |
| 3 | `/linkedin-business-card-gif/` | Clear GIF intent. Omits MP4 and narrows the promise. |
| 4 | `/business-card-gif-maker/` | Useful for non-LinkedIn cards. Loses the screenshot-specific distinction. |
| 5 | `/linkedin-card-flip/` | Shorter, but “card” could refer to games, ads or a profile badge. |
| 6 | `/linkedin-card-gif/` | Compact and broad. The business-card intent is less clear. |
| 7 | `/linkedin-business-card-generator/` | Suggests making a native card from scratch. That is a different job. |

| Search intent | Target |
| --- | --- |
| Primary tool intent | LinkedIn business card animator and GIF maker. Land on the tool. |
| Secondary tool intent | LinkedIn business card video maker, two-sided card flip GIF, 3D business card GIF. Covered by the export and preview instructions. |
| Informational | Share both sides of a LinkedIn business card in one post. Land on the guide. |
| Feature questions | Screenshot crop, GIF versus MP4, mobile browser support and local file processing. Use the existing page sections. |
| Navigational | Shivam Mahajan and LinkedIn Business Card Animator. Use the established domain and descriptive title. |

The tool is independent. Copy states that relationship directly. No LinkedIn logo or proprietary card artwork is used for the sample. The shared page head has one canonical, a complete Open Graph and Twitter set, 1200 × 630 artwork and a WebApplication record. The static page is added explicitly to the existing Astro sitemap. The guide uses the site’s editorial shell, and the tool, guide, blog and project index link to one another. Search indexing requires Google to crawl and select the page. This release did not confirm indexing.

## Competitive research

Values are from public product/help pages checked December 3, 2026. They describe documented features, not hands-on exports. “Unverified” means a feature was not established through the pages reviewed. Mobile behavior, exact resolutions, screenshot-specific cropping, and paid-tier limits are unverified unless noted. The dedicated LinkedIn queries did not reveal another result positioned identically. Generic substitutes are real and close.

| Product | Class and inputs | Two faces, motion and crop | Output and presentation | Account, processing, price and distribution | Lesson and friction |
| --- | --- | --- | --- | --- | --- |
| [3D GIF Maker · 360 Spin](https://www.3dgifmaker.com/360Spin/) | Direct animation substitute. JPG, PNG, GIF, WebP. | Optional back image, vertical 360° and adjustable frame count. Screenshot-aware crop unverified. Visual quality not independently measured. | GIF, optional uploaded background. MP4 and resolution unverified. | Site documents browser GIF generation and upload for its share link unless Private is selected. Free positioning. Explicit watermark and mobile behavior unverified. | A second image and frame controls are already established features. Do not upload a card by default. |
| [Animdock 3D Card Mockup](https://animdock.com/templates/3d-card-mockup/) | Closest direct competitor. PNG, JPG, WebP and AVIF documented in its [tutorial](https://animdock.com/guide/how-to-make-a-3d-card-mockup-animation/). | Two sides, flip, hold-style presets, foil and lighting. Tutorial asks for matched image shapes. Screenshot crop unverified. | Browser MP4, scene controls and background settings. GIF and tested resolution unverified. | Vendor says free, without watermark or subscription. Mobile use and sharing beyond download unverified. | Their rendering and effects are stronger propositions for designers. Compete on capture and crop, with fewer decisions before export. |
| [GifMotion3D / GifOrbit](https://www.giforbit.com/create) | Adjacent 3D image effects. JPG, PNG, GIF, WebP. | One image in the visible flow, multiple effects, live preview and pause. A separate reverse and screenshot crop were unverified. | GIF and transparent or configured backgrounds. MP4 and sizes unverified. | Site describes a free in-browser workflow. Accounts, mobile behavior and watermark unverified. | Compact input flow and a readable preview make the promise clear. |
| [ClickForArt Card Stack](https://clickforart.com/card-stack-animation) | Adjacent motion utility. Image or video. | Stack copies cycle in perspective. Independent card faces and screenshot crop unverified. | MP4, WebM and GIF; transparent background on WebM. Dimensions and mobile unverified. | Public page advertises free use. Account, watermark and processing boundaries unverified. | Label format and transparency explicitly. Avoid unrelated stack effects in a two-face tool. |
| [Wallu Flip Card](https://wallu.ai/templates/flip-card-animation) | Adjacent templated editor. Custom template content. | Flip template and background controls. Screenshot-to-two-textures and crop unverified. | Up to 4K and transparent WebM documented. Exact GIF and MP4 availability for this template unverified. | Advertised paid plans from $4.99/month with unwatermarked exports. Rendering and mobile details unverified. | Good example of selling an effect by name. Paid template setup has more friction for a one-off LinkedIn post. |
| [Rotato](https://rotato.app/) | Adjacent 3D mockup editor for screen artwork. | Device-centric mockups and camera movement. Two business-card faces and crop unverified. | Images and movies, preset scenes. Exact formats and free resolution unverified from the page reviewed. | Free entry point advertised. Export limits, watermark and processing boundaries not independently checked. | Reference for camera restraint and realistic stills. A device-scene editor would add steps for our use. |
| [Canva Business Cards](https://www.canva.com/create/business-cards/) | Indirect design-to-share competitor. Business card templates and its wider image/video editor. | Users can design card artwork. A dedicated rotating front/back import and screenshot crop workflow unverified. | General video tools and MP4 conversion listed. Card template export and resolution limits unverified. | Free and paid plans listed. Watermark, account and privacy rules depend on workflow and assets. | Strong discovery for card creation. Keep our title from implying native card creation. |
| [Jitter](https://www.jitter.video/) | Indirect timeline/template editor. Layers and custom design assets. | Editable motions. A prewired native LinkedIn card pair and screenshot crop unverified. | Public site advertises video, GIF and Lottie exports. Per-tier sizes, backgrounds and watermark unverified. | Free entry point advertised. Account, processing and mobile workflow unverified. | Useful for designers who want full timeline control. The extra setup is outside the focused tool. |
| [Renderforest Mockup Editor](https://www.renderforest.com/help-and-support) | Adjacent static mockup maker with image uploads and backgrounds. | Static pack-based scene. No evidence of a two-sided rotating business-card preset in reviewed help. | JPEG mockup downloads. GIF and MP4 unverified for this editor. | Help describes watermark on free exports and paid high-resolution JPEGs. Client-side processing and mobile unverified. | A static mockup is a useful substitute for people who do not need motion. |
| [Kapwing GIF Maker](https://www.kapwing.com/tools/make/gif) | Indirect editor/transcoder lead. Scope is asset-to-GIF editing. | Dedicated two-sided projection, screenshot crop, or motion quality unverified. | GIF positioning. Exact MP4, size and background options unverified for this tool page. | Current plan, mobile, processing, sharing and watermark specifics were not established during this audit. | Keep conversion as a fallback, without making it an extra step in the normal path. |

Open-source leads and trading-card tools were researched as neighboring terms. No verified GitHub or Product Hunt result in the reviewed search results justified a “first” claim. LeetCode badge rotations were a motion reference, with no badge art or implementation copied.

## Rollout and format evidence

- LinkedIn announced a global rollout over the coming months on October 15, 2026. Its November 18 release said cards were available to all LinkedIn members. Its product page adds a device and language condition: mobile, English, latest app, listing iOS 9.1.588+ and Android 4.1.1271+. Do not infer a country-by-country eligibility list from the separate Network Feed rollout. [October announcement](https://news.linkedin.com/2026/new-ways-to-build-meaningful-connections) · [November announcement](https://news.linkedin.com/2026/new-ways-to-build-and-stay-connected-with-your-professional-network) · [Product page](https://members.linkedin.com/business-card)
- LinkedIn documents sharing from the profile, lock screen and wallet. The public documentation reviewed did not establish native export of a custom looping card video for a post. The official launch itself includes an instructional GIF. It does not prove every member can export one from a card.
- Nicole Fleischer publicly discussed the card and its in-person sharing animation. The search snapshot displayed 10 comments. The post’s exact calendar publication date and impressions were not independently verified. LinkedIn also links product manager Luke Millar’s explainer through the November announcement. These are examples of feature discussion, not evidence of broad viral performance. [Example post](https://de.linkedin.com/posts/nicole--fleischer_linkedin-bringt-die-visitenkarte-zur%C3%BCck-activity-7531631111416901632-ieG0) · [Official explainer lead](https://lnkd.in/p/em5G7-mE)
- LinkedIn’s organic video help lists 75 KB to 5 GB, no more than 15 minutes, with a minimum of three seconds on desktop or two on mobile. It lists 10–60 fps and supports the square and portrait framing used here. Media help lists MP4 and GIF. It lists a GIF limit of 500 frames or 36,152,320 pixels. H.264 in MP4 is the tested recommendation for the launch, without claiming that LinkedIn accepts every encoder profile. Autoplay varies by user context. [Organic video specs](https://www.linkedin.com/help/linkedin/answer/a7494039) · [Supported media](https://www.linkedin.com/help/linkedin/answer/a564109/)
- The launch is time-sensitive because the card rollout is recent. “How do I show both sides?” lasts as long as people post cards, and the generic two-sided workflow can survive if use of the LinkedIn feature declines. No impression estimates or keyword volumes were available.

## Hook shortlist

Scores are editorial judgments out of five, in this order: curiosity, timeliness, clarity, authenticity, audience fit, likelihood of trial, discussion value. These are hypotheses for choosing one post, without predictive engagement numbers.

| Rank | First line | Scores |
| --- | --- | --- |
| 1 | LinkedIn gave me a business card with two sides. I wanted one post. | 5/5/5/5/5/5/4 |
| 2 | I wanted my LinkedIn business card to move like a LeetCode badge. | 5/5/4/5/5/4/5 |
| 3 | I built a free tool to show both sides of a LinkedIn business card in one post. | 4/5/5/5/5/5/4 |
| 4 | Two screenshots went in. This is what came out. | 5/4/3/5/5/4/4 |
| 5 | My LinkedIn business card has four things I built. | 5/5/4/5/5/3/5 |
| 6 | I tried to post my LinkedIn card. One screenshot left half of it out. | 4/5/5/5/4/5/4 |
| 7 | I put a Highland cow and a cursor on my LinkedIn business card. Then I built a way to show them. | 5/5/4/5/5/4/5 |
| 8 | The trickiest part of animating a business card was giving people time to read it. | 5/4/4/5/5/4/5 |
| 9 | This LinkedIn card flip starts with two ordinary phone screenshots. | 4/5/5/5/4/5/3 |
| 10 | I built the missing step between making a LinkedIn card and posting both sides. | 4/5/5/4/4/5/4 |
| 11 | A business card is small enough to fit on your screen. The screenshots weren’t. | 5/4/4/5/4/4/4 |
| 12 | I wanted a card animation I could export without sending the card anywhere. | 4/4/5/5/4/5/4 |
| 13 | My business card needed a pause button. | 5/3/3/5/4/3/4 |
| 14 | I built a browser tool around one tiny problem with posting my LinkedIn card. | 4/5/4/5/4/4/4 |
| 15 | Front, back, and a five-second loop. | 4/4/4/5/4/4/3 |

## Post drafts

### 1. Recommended short launch

LinkedIn gave me a business card with two sides. I wanted one post.

So I took two screenshots and built a small tool that turns them into a rotating GIF or video.

I made it pause on each side, so there’s time to read it.

If you’ve made a card, try it with your two screenshots. The images stay on your device.

https://shivammahajan.com/linkedin-business-card-animation/

### 2. Build in public

I wanted my LinkedIn business card to move like a LeetCode badge.

The phone screenshots included app controls around the card. A continuous spin also gave me less time to read either side.

So I added separate crops for each screenshot and a pause on each face. I kept the editor in the browser because a business card can have a QR code or contact details on it.

It’s free to try, and there’s a sample if you want to see it before uploading anything.

https://shivammahajan.com/linkedin-business-card-animation/

### 3. Engineering angle

The trickiest part of animating a business card was giving people time to read it.

I made one Canvas renderer for the preview and the export. A five-second loop holds each face for roughly a second and a half, then turns. For GIF, identical hold frames can share one frame with a longer delay. For video, the browser offers MP4 or WebM depending on what it can encode.

The crop is confirmed by the person uploading it. A low-contrast screenshot can look like it has a border when it doesn’t.

If you try it and hit a screenshot that’s hard to crop, I’d like to know which phone and theme you used. You can describe it without sharing the card.

https://shivammahajan.com/linkedin-business-card-animation/

### 4. Personal portfolio angle

My LinkedIn business card has four things I built.

There’s the CatCaller cat, the DIYPets Highland cow, the Clickless cursor and the SM’s DEX logo. I added the chrysanthemum from my portfolio and signed it by hand.

A single screenshot left half the card out. I wanted a five-second loop that stopped long enough for people to look at both sides. I ended up building a free browser tool for it.

If you made your own card, I’d like to see what you chose to put on it.

https://shivammahajan.com/linkedin-business-card-animation/

### 5. Minimal product announcement

I built a free LinkedIn business card animator.

Add a screenshot of each side, check the crop, and export one loop. GIF works without a video encoder. MP4 appears when your browser supports it.

https://shivammahajan.com/linkedin-business-card-animation/

## Posting and distribution

When the real screenshots are available, use a silent 1080 × 1350 H.264 MP4. Start on the front. Keep the five-second turn if the two faces read comfortably on a phone. Attach a separate cover frame if the LinkedIn composer offers it. Compare square if the final 4:5 layout leaves too much space. Review the QR code and contact details yourself before attaching the file. The available sample is fictional and should not be described as your card.

Put the URL after the concrete invitation in the launch post so it’s easy to find. An optional first comment can link the guide. The research did not establish a universal reach penalty for external links. Try one clear link, measure real results, and keep hashtags optional. If needed, use #BuildInPublic or #LinkedInBusinessCard, at most two.

**First comment:** “If your screenshot includes the app toolbar, open Crop on that side and trim it before exporting. Here’s the walkthrough: https://shivammahajan.com/blog/how-to-animate-linkedin-business-card/”

**Reply to a card:** “The back tells a different story from the front. What made you choose that detail?”

**Reply to a crop problem:** “Was the screenshot taken in light or dark mode? The phone model and what the crop missed are enough to help me reproduce it.”

**Reply to a format question:** “MP4 shows up when your browser can encode it. GIF works independently. Save the file first, then attach it in LinkedIn.”

| Priority | Channel | Fit, submission and trade-off |
| --- | --- | --- |
| 1 | [LinkedIn](https://www.linkedin.com/) | Your existing technical audience and the feature’s home platform. Use one native MP4, one link and a concrete question. Replace the fictional preview with your real approved media before using a personal caption. |
| 2 | [Show HN guidelines](https://news.ycombinator.com/showhn.html) | Developers can try the working sample without a signup. A post is appropriate only if you want to discuss the engineering behind the renderer and crop. Link directly to the tool and be available for feedback. Avoid soliciting upvotes. |
| 3 | [Product Hunt](https://www.producthunt.com/launch) | A possible fit for a public maker utility. Check the current submission rules and account eligibility. Prepare the logo, screenshots, brief demo and a maker comment. Higher preparation effort than LinkedIn. |
| 4 | [r/SideProject](https://www.reddit.com/r/SideProject/) or a relevant maker community | Check the current self-promotion policy before posting. Share a small build note with the output and what you changed in response to testing. Avoid duplicate cross-posts. |
| 5 | A curated free-tool list | Pitch only lists that already cover animation or GIF utilities and accept submissions. Offer a working sample and describe local processing. Skip directories that sell links or require a reciprocal link. |

Suggested maker summary for the latter channels: “Two card screenshots in, one rotating animation out. Browser-only crop, front and back inspection, GIF and available video formats.” No accounts were created and no external posts were published.

## Reproducible checks

The P0 replay on 3da69e8 reproduced all three reported Ahrefs failures: missing self-canonical, Open Graph site metadata and Twitter card metadata. The original GitHub log download returned a proxy 403, while the Actions API confirmed the failing build step. The P0 patch never changed the checks.

Run `npm run build` and `node --test tests/card-animator.browser.mjs`. Set `CHROMIUM_PATH` for a nonstandard Chromium install and `CARD_ARTIFACTS_DIR` to save screenshots and downloads. The regression exercises JPEG and PNG inputs, malformed and oversized input, dark and light cropped screenshots, confirmed auto crop, keeping an already-cropped card, preview positions, side swapping, export cancellation, stale exports, reset, mobile width and request isolation. The native-share button is shown only when the browser reports file support.

The initial JavaScript modules total 8.7 KB when gzipped locally. The GIF encoder adds 1.9 KB when first used. In the final Chromium regression, one synthetic square GIF exported and decoded in 0.93 seconds (396,365 bytes), and one square MP4 did so in 5.46 seconds (290,461 bytes). A separate fictional 4:5 sample decoded as H.264 at 1080 × 1350, 4.984 seconds and 388,814 bytes. Its 640 × 800 GIF was 443,589 bytes across 28 stored frames, with 5.000 seconds of frame delays and the infinite-loop flag. The video target is 24 fps; the independent decoder reported an average near 20 fps for that particular run. These figures are local observations, not device benchmarks or LinkedIn transcoding measurements.

The browser test is desktop Chromium plus mobile emulation. Physical iOS Safari, native share sheet behavior and actual LinkedIn posting are outside the tested cases. The test archive contains fictional or synthetic art only. GIFs were decoded in Chromium, Pillow and FFmpeg. MP4s were decoded in Chromium and FFmpeg. The deployment workflow makes real HTTP requests to the custom domain for the page, the new module and the guide after GitHub Pages deploys them.

## Private launch assets

The supplied LinkedIn ZIP contains 1,305 share records. A review of 60 recent nonempty descriptions found the Days of Code format throughout and a median of 270 characters. No post-level engagement metrics or card image/video files were present in that archive. The previous sandbox outputs and IMG_0670.jpeg / IMG_0671.jpeg were unavailable. A real personal export needs those two originals. The supplied demo uses Avery Park and Studio Notes for the fictional card.

## Final demo update

The owner explicitly requested his real card as the public preview. The two cropped WebP faces now replace fictional artwork in the interactive demo. The local originals remain available at full resolution; the public demo uses smaller compressed assets. Transparent, tight landscape GIF is the default, with white compositing for MP4. The earlier metrics and implementation details above describe the initial release.
