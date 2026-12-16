# Gem Bluff UI and SEO audit

| Finding | Change |
| --- | --- |
| The sample board filled the setup area without teaching play. | The setup shows the same tower before and after a blue call. Recesses mark the removed gems. |
| Two how-to sections repeated rules, and the title described both a divider game and candy elimination. | One ordered rules section explains the mechanic, including a missed call and final reveal. The title and description use candy elimination and name the available play modes. |
| Waiting players saw a disabled prompt asking them to select a color. | The call panel distinguishes the active turn, the rival’s turn, and a call being sent. Palette buttons use one spoken color name. |
| The social card asked players to guess a secret row and included a button in the image. | The replacement depicts a tower beside a sealed rival tray. Open Graph and Twitter use matching descriptions and image alt text. |

## Assets

The six candy colors come from Evan-Amos’s CC0 Smarties photo. The walnut texture comes from Poly Haven’s CC0 Wood Table 001. The two runtime textures total 3.3 KB at 1× and 9.3 KB at 2×, with exact sizes and checksums in [the asset manifest](asset-manifest.json). The trays, divider, covers, and controls use CSS. The replacement share card uses the same candy and wood textures and is 84 KB. No generative artwork was needed for this pass.

The [Oink-inspired asset study](https://github.com/smresponsibilities/smresponsibilities.github.io/blob/docs/gem-bluff-oink-asset-catalog/docs/gem-bluff/oink-asset-perspective-review.md) covers candidate marbles, lids, trays, and other components. Its recommendation to preserve the overhead layout fits the current board. The existing textures and CSS already cover the components needed on screen.

## Search verification

The game keeps one indexable canonical route at `/candy-elimination-game/`, with links from the project index and Pour Duel. Title, description, structured data, and share tags are present in the static HTML. The build checks the sitemap, canonical URL, image dimensions, and internal links. Search rankings and click-through are outside this audit.
