# Fierce Forms contemporary assets

The six studies and Sanjaya hero are contemporary generated illustrations, not museum or historical works. The museum originals, their generated plates, and the photographic editorial variants are maintained separately.

To regenerate the six studies, use the pristine edition-master.png in the delivered Fierce Forms review bundle (SHA-256 recorded in edition.json) and Pillow 13.0.0 with WebP support:
`python scripts/fierce-edition/build-edition.py edition-master.png /tmp/fierce-edition-rebuild`
Compare that output directory with public/clickless/round-11/fierce/edition before replacing files. The Sanjaya art direction is recorded separately.
