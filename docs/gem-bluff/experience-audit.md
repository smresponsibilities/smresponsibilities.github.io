# Gem Bluff experience audit

Reviewed the opening screen, room invitation, tower build, first call, and reveal before changing the design. Reference evidence comes from public product pages and guides. This was a first-time walkthrough, with no participant study or in-person ride testing.

| Reference | What works | What Gem Bluff changed |
| --- | --- | --- |
| [Oink Games’ Fafnir](https://oinkgames.com/en/games/analog/fafnir/) | The gems and screens make the hidden information tangible. | Keep the single practice tray and consistent faceted pieces. Show build progress directly on the tower. |
| [Disney’s Toy Story Mania](https://disneyland.disney.go.com/attractions/disney-california-adventure/toy-story-mania/) | A successful action has an immediate, visible payoff. | A call arriving on your turn nudges the gem into view. The reveal names the color that cleared the final gem, and the winner still gets a gem burst. |
| [Kahoot’s live hosting flow](https://support.kahoot.com/hc/en-us/articles/360039422694-How-to-host-a-live-kahoot) | Joining and hosting have clear next actions, and the entry code is prominent. | Put the room code and Share before the raw link. Show both seats and whether they are connected, building, or sealed. |

Bricolage Grotesque gives headlines a distinct voice. Atkinson Hyperlegible Next is used for reading and controls, and Departure Mono remains for room codes and counts. The new fonts are self-hosted Latin subsets under the SIL Open Font License, about 75 KiB combined. The standalone preview embeds them.

Room readiness uses the existing state sent to both players. It does not reveal any gem colors or counts.

## Additional primary-source comparison (16 December 2026)

This is a product-pattern comparison, not a claim that Gem Bluff reproduces these games or that the authors endorse it.

| Reference | Verified product pattern | Transferable lesson | Deliberate non-copy |
| --- | --- | --- | --- |
| [Rafter Five — Oink Games](https://oinkgames.com/en/games/analog/rafter-five/) | A small physical balance game uses five differently shaped rafters and treasure pieces; precarious placement creates suspense and a collapse can change the outcome. | Make the board state physically legible, and let a consequential action visibly change it. Gem Bluff uses a stable tower/tray and a short gem-removal motion rather than simulated physics. | Do not borrow Rafter Five's raft, rafters, treasure-chest art, or balancing rules. |
| [Let's Play! Oink Games](https://oinkgames.com/en/games/digital/lets-play-oink-games/) | Oink documents online cross-platform play, friend-only tables with a code, offline multiplayer, and solo CPU modes for supported titles. | Make play mode and invitation route obvious before setup; keep room entry distinct from the game board. | Gem Bluff remains a browser-first, two-player game with its own room protocol and no account requirement; do not imply cross-platform native-app parity. |
| [Kahoot! join flow](https://support.kahoot.com/hc/en-us/articles/360039890713-Kahoot-join-How-to-join-a-Kahoot-game) | Players can join using a session PIN, direct link, or QR code; accounts are usually not required, subject to host settings. | Keep the room code visible and provide a shareable direct link so the guest does not need to retype a code. | No QR join is claimed or implemented by this comparison. |
| [Kahoot! live hosting](https://support.kahoot.com/hc/en-us/articles/360039422694-How-to-host-a-live-kahoot) | The host presents a PIN or QR/link, participants join, and the host starts the session; disconnected players may resume an existing player identity. | Communicate room readiness and reconnect state, not just a raw socket status. | Gem Bluff's two-seat readiness rail is not a classroom host dashboard or participant leaderboard. |
| [Toy Story Mania — Disney](https://disneyworld.disney.go.com/attractions/hollywood-studios/toy-story-mania/) | A competitive 4D target game uses moving targets, distinct short rounds, visible scoring, and higher-value difficult targets. | A call should have an immediate visible payoff; the reveal and winner state should feel like a conclusion, not a plain status update. | Gem Bluff does not copy the attraction, characters, target art, scoring model, or motion effects. |

### Evidence limits

- Rafter Five and Oink digital-game claims above are based on the publisher's current product pages. Kahoot claims are based on its official help articles. Toy Story Mania claims are based on Disney's official attraction page.
- The live shivammahajan.com/candy-elimination-game/ production page was not successfully inspected in the prior browser run. This comparison therefore validates design decisions against public references and the PR's local build only; it does not certify production parity.
- No user study, session analytics, conversion uplift, or measured retention improvement is claimed. The next acceptance step is a live production visual and interaction check after deployment, not an inference from these references.
