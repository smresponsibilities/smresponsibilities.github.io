# Original, owner-reviewed Python notes

This directory intentionally starts with no entries. Archived journal entries are not treated as solutions. Only add original prose, an original worked example, and the owner's accepted Python submission. The quality gates reject structural deficiencies but cannot establish authorship or LeetCode acceptance; review both before committing.

Run `npm run add-solution -- --day 1315 --lc 4125 --python /path/to/accepted.py --metadata /path/to/notes.json` after the assets exist. The metadata JSON must supply `leetcodeUrl`, `plainEnglish` (minimum 25 words), `pattern`, `timeComplexity`, `spaceComplexity`, `gotcha`, `customExample` (`input`, `output`, `explanation`, all strings), and `updatedAt` (honest YYYY-MM-DD). The CLI refuses overwrites and refuses invalid records. Do not commit the owner’s submission artifacts other than the approved public solution entry.

Existing milestone URLs remain indexable. A non-milestone becomes indexable only if its archived route and matching reviewed solution meet the shared gate. Build, verify the sitemap and rendered HTML, and follow owner release approval separately. Do not use production indexing as a validation step.
