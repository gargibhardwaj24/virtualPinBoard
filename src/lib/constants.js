/**
 * Design tokens shared by the board, the composer and the paper templates.
 * Everything visual keys off these — categories carry their own paper/ink pair
 * so a note looks like real coloured stationery rather than a tinted div.
 */

export const CATEGORIES = [
  {
    id: 'thought',
    label: 'thought',
    hint: 'just something crossing my mind',
    glyph: '☁',
    paper: '#FFFCF2',
    ink: '#514639',
    accent: '#D6C3A0',
    chip: '#EFE3CB',
  },
  {
    id: 'idea',
    label: 'idea',
    hint: 'a spark worth keeping',
    glyph: '✦',
    paper: '#FFF2BE',
    ink: '#6B5410',
    accent: '#F0C132',
    chip: '#FFE38A',
  },
  {
    id: 'todo',
    label: 'to-do',
    hint: 'a thing i owe the world',
    glyph: '✓',
    paper: '#DEE9FF',
    ink: '#243F79',
    accent: '#3A63C8',
    chip: '#BFD3FA',
  },
  {
    id: 'feeling',
    label: 'feeling',
    hint: 'putting it down so it stops circling',
    glyph: '♡',
    paper: '#FFE1EF',
    ink: '#8A2B5C',
    accent: '#F27BB0',
    chip: '#FFC3DD',
  },
  {
    id: 'remember',
    label: 'remember',
    hint: 'do not let this slip',
    glyph: '☾',
    paper: '#EBE3FF',
    ink: '#4B3A80',
    accent: '#9B84E8',
    chip: '#D7CBFB',
  },
  {
    id: 'someday',
    label: 'someday',
    hint: 'not now, but one day',
    glyph: '❊',
    paper: '#E3F0DE',
    ink: '#31543A',
    accent: '#7FA97F',
    chip: '#C6E2C0',
  },
]

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]))

/**
 * Paper templates for written notes.
 * `w` is the note width in board units (the board has its own coordinate space,
 * see geometry.js), `clipped` means the shape is cut with clip-path so the
 * shadow has to come from a drop-shadow filter instead of box-shadow.
 */
export const TEXT_TEMPLATES = [
  {
    id: 'sticky',
    label: 'sticky',
    w: 214,
    maxChars: 180,
    placeholder: 'quick — before it goes',
    tape: 'pin',
  },
  {
    id: 'index',
    label: 'index card',
    w: 300,
    maxChars: 260,
    placeholder: 'the long version…',
    tape: 'pin',
  },
  {
    id: 'receipt',
    label: 'guest check',
    w: 236,
    maxChars: 220,
    placeholder: 'order of the day',
    tape: 'clip',
    clipped: true,
  },
  {
    id: 'ticket',
    label: 'ticket stub',
    w: 288,
    maxChars: 90,
    placeholder: 'admit one thought',
    tape: 'tape-1',
  },
  {
    id: 'torn',
    label: 'torn page',
    w: 262,
    maxChars: 190,
    placeholder: 'ripped out of somewhere',
    tape: 'tape-2',
    clipped: true,
  },
  {
    id: 'letter',
    label: 'love letter',
    w: 272,
    maxChars: 320,
    placeholder: 'my favourite love language is…',
    tape: 'tape-2',
  },
  {
    id: 'stamp',
    label: 'postage',
    w: 190,
    maxChars: 80,
    placeholder: 'a small dispatch',
    tape: 'pin',
    clipped: true,
  },
  {
    id: 'label',
    label: 'name tag',
    w: 240,
    maxChars: 60,
    placeholder: 'hello, my name is…',
    tape: 'tape-1',
  },

  /* ---------------------------------------------- pinterest papers
     Collage sheets rather than single pieces of stationery: a printed
     mat, torn paper layered on top, and stickers glued over the seam.
     `collage: true` is what tells NotePaper to build the stack and the
     stylesheet to stop treating the paper as one flat rectangle. They
     are `clipped` too, because the layers overhang each other and a
     box-shadow around the bounding box would give the game away. */
  {
    id: 'gingham',
    label: 'gingham',
    w: 274,
    maxChars: 150,
    placeholder: 'torn out of my notebook',
    tape: 'pin',
    collage: true,
    clipped: true,
  },
  {
    id: 'bloom',
    label: 'blush collage',
    w: 286,
    maxChars: 200,
    placeholder: 'something soft to say…',
    tape: 'clip',
    collage: true,
    clipped: true,
  },
  {
    id: 'doily',
    label: 'lace doily',
    w: 292,
    maxChars: 170,
    placeholder: 'pretty enough to keep',
    tape: 'pin',
    collage: true,
    clipped: true,
  },
  {
    id: 'poster',
    label: 'poster board',
    w: 258,
    maxChars: 110,
    placeholder: 'say it loud',
    tape: 'tape-1',
    collage: true,
    clipped: true,
  },
]

export const TEXT_TEMPLATE_BY_ID = Object.fromEntries(TEXT_TEMPLATES.map((t) => [t.id, t]))

/** Frames available once a photo is on the board. */
export const PHOTO_TEMPLATES = [
  { id: 'polaroid', label: 'polaroid', w: 232, tape: 'pin' },
  { id: 'washi', label: 'taped', w: 236, tape: 'tape-2' },
  { id: 'filmstrip', label: 'filmstrip', w: 226, tape: 'clip' },
  { id: 'photostamp', label: 'stamp', w: 210, tape: 'pin', clipped: true },
]

export const PHOTO_TEMPLATE_BY_ID = Object.fromEntries(PHOTO_TEMPLATES.map((t) => [t.id, t]))

/** Pushpin colours, picked per note so the board reads as a real one. */
export const PIN_COLORS = ['#E45B6B', '#3A63C8', '#F0B429', '#5FA97F', '#B98BE0', '#F27BB0']

/** Washi tape treatments. */
export const TAPE_STYLES = ['tape-plain', 'tape-stripe', 'tape-dot', 'tape-gingham']

export const BOARD_THEMES = [
  { id: 'cork', label: 'cork', swatch: '#C79A63' },
  { id: 'honey', label: 'honey', swatch: '#DDB273' },
  { id: 'linen', label: 'linen', swatch: '#E4DACB' },
  { id: 'dusk', label: 'dusk', swatch: '#6E6480' },
]

export const STORAGE_KEY = 'pinboard.v1'
