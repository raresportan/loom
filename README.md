# The Fox and the Loom

A nonogram puzzle game told as a folk tale: stitch pictures from number clues to unlock the next part of the story.

[Play in browser](https://raresportan.github.io/loom/)

![The Fox and the Loom gameplay screenshot](Weaving.png)

## Install for offline play

Open [the browser game](https://raresportan.github.io/loom/) while online. Use the install option in Chrome or Edge, or **File → Add to Dock** in Safari on Mac. Open the installed game once while online. When **Ready to play offline** appears, the game files are stored on your device and you can launch it without a connection.

Open **The Fox and the Loom.app** on macOS. Everything runs offline. Progress, undo history and the sound setting save locally. The tale lets you reread unlocked chapters. New game asks for confirmation before replacing your journey.

Read rows from the left and columns from above. Each number is the length of one continuous group of stitches. Leave at least one blank between groups. The picture appears when all stitches are correct. Marking empty squares is optional.

Click or drag to stitch. Right-click or Control-click marks an empty square. Repeat a mark to erase it. S selects Stitch, X selects Empty, H gives a hint, Z undoes, M toggles music, and ? shows instructions. Escape returns to the cover or resumes. Control-Command-F toggles full screen.

Build with `sh build.sh`. Run `sh build.sh test` for an isolated Mac playthrough. Run `cat src/thread.js src/tale.js verify.js | node` to check every puzzle can be solved from its line clues alone. The local font licenses are in src/fonts.
