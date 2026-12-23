#!/bin/sh
# Concatenate the source parts into the single self-contained index.html
cd "$(dirname "$0")"
cat src/00_head.html src/10_data.js src/20_init.js src/30_sim.js src/40_tick.js src/45_empire.js src/46_rework.js src/47_season.js src/50_events.js src/55_events2.js src/57_talk.js src/60_ui.js src/70_modal.js src/80_act.js src/99_tail.html > index.html
echo "built index.html ($(wc -c < index.html) bytes)"
