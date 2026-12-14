# Nativity Builder (AppADay 221)

Live: https://augustineiacopelli.github.io/appaday-221-nativity-builder/

Nativity Builder is a creche your family can set up on any phone or computer. It is a single self-contained HTML file with no build step, no keys and no network calls. Category: Interactive.

## What it does

Sixteen original figures wait in a tray under the stage: the Manger (already placed), Mary, Joseph, the Christ Child, an ox, a donkey, two shepherds, two sheep, an angel, the star, three Wise Men and a camel. Tap a tile to put a figure in its usual spot, or drag it up onto the stage. Figures snap gently to good spots (Mary beside the manger, the ox and donkey in the stable) and grow slightly as they come toward the front, so a scene has depth. Tap any figure to read its line from the Gospels with the reference (World English Bible, public domain), and tap Read aloud to hear it. Flip turns a figure to face the other way, Tray puts it away, and dragging a figure onto the tray does the same. Night and Day backdrops are in Settings.

Keyboard: Tab to a figure, arrow keys move it by 10 units (Shift for 40), F flips, Enter opens the card, Delete puts it back.

## The church year

The Christ Child is locked until December 25 and the Wise Men and camel until Epiphany. During Advent the banner counts down the days. After Christmas a small caravan travels across the far hill toward the stable, and tapping it tells you how many days away the Magi are. Epiphany is the Sunday between January 2 and 8 (US) or January 6, your choice in Settings. When Epiphany arrives the first time, a toast says the Magi have arrived and their tiles pulse once. Free play in Settings unlocks everything. A shared link always shows every figure it contains, even ones still locked for the viewer.

## Save and share

The address bar always holds your scene, so the link is your save. Copy Link uses the phone share sheet on touch devices, the clipboard elsewhere, and a selectable box as a last resort. The format is `#v1-n-N500560-M410575-J600570f`: a version, a backdrop (n or d), then one token per figure with a letter, x and y as three digits each (stage units 0 to 999 and 0 to 699) and an optional f for flipped. Links from a newer version, or that are not Nativity Builder links, show a notice and load your saved scene. If you open the app with no link it restores your last scene from this device (keys appaday.221.scene, appaday.221.settings and appaday.221.magiSeen).

Add `?date=YYYY-MM-DD` to the address to preview any day of the church year.

## Privacy and art

All art is original inline SVG. Scripture is from the World English Bible, which is in the public domain. Nothing is uploaded and no outside service is used.

## Tests

`node test.js` checks the pure core (Advent and Epiphany dates, season phases, the share link encoder and decoder, depth scaling and layering, snapping, verses, head tags). `tests/e2e.js` in the ship set drives the real page in Chrome with mouse and touch: tray drag, tap cards, read aloud, flip, keyboard, link round trip, locks by date, caravan, Free play, Arrange, Reset, phone and landscape layouts and a sideways tray swipe.
