# pinboard

A place to put the thoughts you have nowhere to put. Type one out, pick how it
feels, and watch it fly onto a cork board and get pinned there.

```bash
npm install
npm run dev
```

## How it's put together

```
src/
  App.jsx              board state, placement, persistence, drag-and-drop
  components/
    Board.jsx          the cork surface + the scroll/zoom viewport
    Note.jsx           one pinned thing: drag, flight-in, pin drop, removal
    NotePaper.jsx      the paper itself — shared by the board and the composer
    Composer.jsx       the write-it-down sheet with the live preview
    NoteViewer.jsx     tap a note to read/edit it full size
    Decorations.jsx    stickers printed on the board
  lib/
    constants.js       categories, paper templates, themes
    geometry.js        board coordinate space, placement, tidy layout
    utils.js           storage, image downscaling, clip-path shapes
```

### The coordinate space

Notes store their position **normalised** (`nx`, `ny` in 0–1) rather than in
pixels. The board itself has two profiles — `1520×1020` on desktop, a tall
`760×1460` on phones — and the whole thing is CSS-scaled to fit the viewport.
That's why a board survives a resize, a rotation, and the jump between devices
with its arrangement intact.

Because the board is scaled, dragging divides the pointer delta by the current
scale (`Note.jsx`), and the composer's fly-to-board animation converts the
preview's screen rect into board units (`App.jsx → pinNote`).

### Storage — the temporary bit

Everything currently lives in one `localStorage` key (`pinboard.v1`) via
`loadBoard` / `saveBoard` in `lib/utils.js`, and images are inlined as data URLs
after being downscaled to 1000px. That's the whole persistence layer, and it is
deliberately a single seam: swapping in a per-user backend means replacing those
two functions and uploading images somewhere real instead of stuffing them into
the JSON blob. The 5MB quota is why a toast appears after a handful of photos.

## What you can do

- **Write** — eight paper templates (sticky, index card, guest check, ticket
  stub, torn page, love letter, postage stamp, name tag), six moods that set the
  paper and ink colour.
- **Pin photos** — the composer's photo tab, the toolbar button, or just drag
  image files straight onto the board; four frames (polaroid, taped, filmstrip,
  stamp).
- **Move things** — drag any note; it comes to the front as you grab it.
- **Read and edit** — tap a note to open it, fix the text, roll a different
  paper, or take it down.
- **Filter** by mood, **tidy** the board into a grid, **zoom**, and switch the
  board between cork, honey, linen and dusk.
- `n` opens the composer, `Esc` closes it, `Ctrl`/`Cmd`+`Enter` pins.
