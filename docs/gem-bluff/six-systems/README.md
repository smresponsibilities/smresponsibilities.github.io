# Gem Bluff design studies

Open [the concept sheet](index.html) from a local HTTP server rooted at the checkout. It contains 24 frames. Each frame is independently interactive, with a sample room and outcome. Use the grayscale toggle to compare typography, geometry, and hierarchy.

## What carried over from OmniScrobbler

The Jumpseat uploads use a globe as both the identifying visual and the place where a flight appears. An episode poster plays a comparable role in the OmniScrobbler study. Its hardware version compresses information into an instrument readout, with mono type, recessed surfaces, and a tight row of controls. The Criterion version makes a serif title and catalog plate the primary read, with widely spaced print rules. The risograph puts a bold chapter number inside a two-ink composition. The terminal compresses the same product into text commands and response codes. The cover-tint version gives the active item more space and uses artwork thumbnails to connect recent items to the main view.

The chosen direction retained cover-tint's navigation, artwork rows and active-item layout. It added the anodized study's episode plate, episode stepper and aligned status stamps. The feedback uploads pick out the footer, domain indicators, backend pills and monograms individually. The implementation plan spells out which of those details to cut. The separate final browser screenshot shows a flight page with a globe, timeline and flight tools. I treated that screenshot as browser evidence from the journey and used the concept sheet and plan to establish the selected popup design. [Journey and visual artifacts](https://github.com/smresponsibilities/omniscrobbler/tree/master/docs/design-journey) · [Craft guide](https://github.com/smresponsibilities/omniscrobbler/blob/master/docs/UI_CRAFT_GUIDE.md) · [Implementation plan](https://github.com/smresponsibilities/omniscrobbler/blob/master/docs/implementation_plan.md)

## Prior Gem Bluff studies

Strip the color from Night Table and its central hierarchy remains a title, two bounded towers, six choices, and a separate confirmation action. The darker table provides mood, while ownership and sightline stay where they were. Secret Ledger adds more readable state headings and useful room status, but its inbox-like strips, two equal tower wells and call rack still make the same screen. Pocket Arcade emphasized the call and pushed the board down the page. Game Almanac added rules and smaller controls. Both still kept the player moving from a heading through a picker to confirmation rather than giving that action a different physical or editorial role. [Earlier studies](../design-study/README.md) · [Craft reset](../craft-reset/README.md)

## Reference observations

I inspected the OmniScrobbler images directly. The public product and help pages below were read through extracted publisher text. The Cloud browser network excludes most of these domains. Image and video links were identified during extraction, but the evidence here for those references is text.

| Source and evidence | Decision in the source | Application to Gem Bluff |
| --- | --- | --- |
| [Fafnir](https://oinkgames.com/en/games/analog/fafnir), publisher text | Players keep their stones behind personal screens and expose them when the round ends. | Give the hidden tower a physical face and show its state in words. |
| [Rafter Five](https://oinkgames.com/en/games/analog/rafter-five), publisher text | One rafter supports multiple pieces, so its removal can change the visible structure all at once. | Teach inclusive removal using the actual stack in the practice tray. |
| [Let’s Play! Oink Games](https://oinkgames.com/en/games/digital/lets-play-oink-games), publisher text | Offers separate online, single-system and CPU routes. | Name each mode by who and where the player is playing before showing settings. |
| [Tokyo Highway Rainbow City](https://www.itten-games.com/en/games/th-r/), publisher text | Roads and cars define the play surface without printed board spaces. | Let the two player positions and shared call area locate the action. |
| [Deep Sea Adventure](https://oinkgames.com/en/games/analog/deep-sea-adventure), publisher text | A compact blue box contains only a submarine, chips, meeples and dice. | Use a simple cover face and make each object in the insert part of play. |
| [Kahoot join](https://support.kahoot.com/hc/en-us/articles/360039890713-Kahoot-join-How-to-join-a-Kahoot-game) and [host](https://support.kahoot.com/hc/en-us/articles/360039422694-How-to-host-a-live-kahoot) docs, text | Direct links identify the room while the host lobby has a separate start action. | Keep link sharing, peer connection and tower readiness distinguishable. Gem Bluff advances when both towers are sealed. |
| [Toy Story Mania](https://disneyworld.disney.go.com/attractions/hollywood-studios/toy-story-mania), publisher text | Visitors move from the toy chest to a spring-action launcher and through separate target sets. | Stage preparation, commitment and outcome as visually different moments. |
| [Jumpseat iOS uploads](https://github.com/smresponsibilities/omniscrobbler/tree/master/docs/design-journey/uploads), inspected screenshots | The globe anchors two entry screens even as labels and markers change. | Put the game object beside the wordmark and carry it into play. |
| [Braun Field Instrument](https://github.com/smresponsibilities/omniscrobbler/blob/master/docs/design-journey/ui-concepts.png), inspected concept image | The readout sits above the lower controls and uses distinct case and contrast. | Let the chamber, readout and keys communicate three different roles. |
| [Criterion and Risograph print studies](https://github.com/smresponsibilities/omniscrobbler/blob/master/docs/design-journey/ui-concepts.png), inspected concept image | One uses a catalog spine and typography, while the other uses hard two-ink borders and a large numeral. | Build the editorial and two-ink options around distinct type and print structures. |
| [Wordle](https://www.nytimes.com/games/wordle/index.html), page text | Its entry explains the objective with the two numbers needed to play. | Keep the entry pitch short and teach the removal rule through the practice tray. |
| [Clubhouse Games](https://www.nintendo.com/us/store/products/clubhouse-games-51-worldwide-classics-switch/), publisher text | Mosaic Mode joins phone-sized play surfaces into a single board for supported games. | Treat a player’s view as a seat at the same table. |

## What the player needs

| Moment | Signal |
| --- | --- |
| Start | Which opponent mode is selected and where to start or join. |
| Invite | A copyable invitation, who is connected, and whether the room is waiting. |
| Build | Which gems are private, the stack order and slot count, and when Seal becomes available. |
| Sealed | Confirmation that the stack is locked and the other player can still be building. |
| Call | Whose turn it is, what remains private, which color is selected, and what the previous call disclosed under the chosen rules. |
| Pass | A clear turn handoff and a record of the color called. |
| Reveal | Winner first, decisive call when known, both original towers, and replay. |
| Rematch | A way for both players to commit to the next match and return to building. |

The deployed page's extracted text uses “Choose an opponent” and lists “Online,” “Local” and “Solo.” PR #171 uses “Choose your rival” and adds an inline description of each mode. Production gameplay and production browser pixels were unavailable. The before captures come from PR head `41ca91d5217d82228a25120ed713b5378bd8d8bf` with a local Workerd room server. [Deployed game](https://shivammahajan.com/candy-elimination-game/) · [PR #171](https://github.com/smresponsibilities/smresponsibilities.github.io/pull/171)

## Selection

| Study | What stands up at 320 px and in grayscale | Tradeoff |
| --- | --- | --- |
| Pocket Game Box | The stacked wordmark, double-line cover and inset make a clear product shape. The room and build controls use the same material. Large gems anchor the cover, option tray and win. | The call and private player position need clearer separation on the shared board. |
| Mechanical Guessing Machine | The status readout, ribbed shutter and control depth identify the instrument quickly. The call changes the readout and locks input. | Compact mono headings feel technical for a quick bluff and the result has less emphasis. |
| The Color Call | Cue, spotlight and finale stay distinct without hue. The selected gem occupies the spotlight. | Large theatrical headings compete with the picker on ordinary turns. |
| Two-Ink Play Sheet | The printed fold and ruled index survive grayscale. | Three small specimen columns make the gem artwork and labels less prominent. |
| On the Table | The opposing seats and shared center communicate who owns which space. The rival remains covered at the far end. | The start wordmark and result are quieter than the cover and stage directions. |
| The Rivalry | The masthead, serif headlines and compact call register give the duel a consistent reading order. | The physical pieces are less prominent and the headline takes space from playing on a phone. |

The implementation uses Pocket Game Box for the lid, color wells, and readiness. On the Table supplies the opposing seats and shared call area. The Color Call supplies a distinct result face and the timing of the existing gem burst. The two live seats are visible in one frame on desktop. At phone widths the far seat stays compact and the private stack wraps below the call controls. Picker labels, selected states, and text feedback carry the changes through keyboard use and reduced motion.

## Assets

The six lossless 160 × 136 WebP sprites come from the first row of the approved generated candy-shell atlas. The production practice tray, builder, picker, live board, replay and win burst all use those files. The old photo atlas and walnut textures are archived separately and no longer served with the game. The sealed-cover artwork remains on the rival screen with a readable label. Bricolage Grotesque, Atkinson Hyperlegible Next, Manrope, Instrument Serif and Departure Mono are bundled type assets. The Open Graph image is separate from the game surface.
