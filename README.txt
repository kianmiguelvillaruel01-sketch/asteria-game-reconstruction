ASTERIA INTERNATIONAL SCHOOL - v21.0
====================================
The main game is the original v17, restored in full, with crash fixes and six
new chapters (16 to 21), a battle system, new regions, quests and fishing. A separate story, The Uncounted, opens from its own link on
the title screen and has its own saves.

PLAY OFFLINE / JOIPLAY
  Title screen > JoiPlay > Download game. Extract the ZIP, tap + in JoiPlay
  and choose index.html. Not yet tested on a physical Android phone.

SOURCE
  src/js                  the original game (v17 base)
  src/js/narrative/story_chapters.js   chapters 1 to 16
  src/js/beyond           Volume Two: chapters 17 to 21, battles, maps, quests
  src/uncounted           the separate story and its own engine copy
  src/launcher.js         opens one or the other
  src/download.js         makes the JoiPlay ZIP from the running page
  docs/v17                original reports
  docs/uncounted          notes for the separate story (some paths are old)

BUILD AND TEST
  npm install, npm run build
  node scripts/qa-original/story.mjs 0     plays all 21 chapters
  node scripts/qa-original/stability.mjs   transfers, saves, Quiet Hour
  node scripts/qa-original/wild.mjs        new regions, foes, fishing, quests
  node scripts/qa-original/classic.mjs     original puzzles, Quiet Hour 1 to 7
  node scripts/qa-original/validate.mjs    every map at every stage
  node scripts/qa-original/magic.mjs       field arts, doors, tide, crafting
  node scripts/qa-original/upgrade.mjs     older saves, slow phone
  node scripts/qa-original/layout.mjs      every line fits on screen
  node scripts/qa-original/whole.mjs       v17 save, story switch, ZIP
  STORY=#uncounted node scripts/qa-wb/story.mjs 0
