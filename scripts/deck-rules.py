"""
SUPERSEDED (2026-11-29): scripts/deck-v2.py now writes src/deck/frames.json. Running this would
overwrite her theme-v2 deck; kept for the record of how the earlier version was built.

Apply the deck's slide rules (DESIGN_SYSTEM.md → "Slide rules") to frames.json.

Usage: python3 scripts/deck-rules.py src/deck/frames.json

Idempotent: running it twice changes nothing. Slides it never touches, at her ask:
the title pages (Figma 7, 15) and the intro world (1–14), apart from the
headline on 4 ("How and why design").
"""
import copy, json, math, sys

path = sys.argv[1]
deck = json.load(open(path))
styles = deck['styles']
by_name = {s['name']: s for s in deck['slides']}

INK = '#1b1b1b'
INK50 = 'rgba(27,27,27,0.502)'
CARD_FILL = 'rgba(211,238,245,0.502)'
DIVIDER_BG = '#e1eef1'

# ── type roles ──────────────────────────────────────────────────────────
CHAPTER = dict(f='b', sz=72, w=600, lh=78.48, ls='-0.02em', c=INK)
QUOTE = dict(f='b', sz=40, w=500, lh=52, ls='-0.02em', c=INK)
HEADING = dict(f='b', sz=48, w=500, lh=60, c=INK)
CARD_TITLE = dict(f='b', sz=32, w=500, lh=32, c=INK)
BODY = dict(f='sf', sz=20, w=400, lh=28, c=INK)
WORDS = dict(f='sf', sz=24, w=400, lh=30, c=INK)   # cards with no title, captions in screen cards
LEAD = dict(f='sf', sz=24, w=400, lh=30, c=INK)    # a lead-in sentence above cards or a screen
META = dict(f='sf', sz=20, w=400, lh=28, c=INK50)
TABLE_HEAD = dict(f='b', sz=24, w=500, lh=31, c=INK)
TABLE_ROW = dict(f='sf', sz=16, w=400, lh=24, c=INK)
TABLE_COUNT = dict(TABLE_ROW, w=600)                # "8 of 9" in the results column

GRID = 24      # cards in a grid
CHIP = 8       # step chips in one row
PAD = 20       # card padding
EDGE = 40
LEAD_W = 794   # measure for a lead-in sentence (about 62 characters at 24 px)

# Content is centred between the title row and the nav (her rule).
# Slides with a heading (or the participants row) centre on 434 = (100 + 768) / 2;
# slides without one centre on 404 = (40 + 768) / 2.
def centre(h, heading=True):
    return round((434 if heading else 404) - h / 2)


def style_index(s):
    s = {k: v for k, v in s.items() if v is not None}
    key = json.dumps(s, sort_keys=True)
    for i, t in enumerate(styles):
        if json.dumps(t, sort_keys=True) == key:
            return i
    styles.append(s)
    return len(styles) - 1


def styled(role, base=None):
    s = dict(role)
    for keep in ('u', 'href', 'li'):
        if base and keep in base:
            s[keep] = base[keep]
    if s['f'] == 'b':
        s['opsz'] = (base or {}).get('opsz', 14)
    return style_index(s)


def restyle(n, role):
    """Give a text layer a role, keeping its links, underline and list markers."""
    n['sg'] = [[a, b, styled(role, styles[i])] for a, b, i in n['sg']]


def text(name, tx, x, y, w, h, role, va='T'):
    return {'k': name, 't': 'TEX', 'x': x, 'y': y, 'w': w, 'h': h, 'tx': tx, 'ar': 'H', 'va': va,
            'sg': [[0, len(tx), styled(role)]]}


def find(n, name):
    if n.get('k') == name:
        return n
    for c in n.get('c') or []:
        r = find(c, name)
        if r:
            return r


def kids(n, name=None):
    return [c for c in n.get('c') or [] if name is None or c['k'] == name]


def root(name):
    return by_name[name]['root']


def set_text(n, tx):
    """Swap a space for a line break (same length, so segments still line up)."""
    assert len(tx) == len(n['tx']), (n['tx'], tx)
    n['tx'] = tx


def lines(n):
    return n['tx'].rstrip('\n').count('\n') + 1


# ── chapter dividers ────────────────────────────────────────────────────
BREAKS = {'Problem space': 'Problem\nspace', 'The pivot': 'The\npivot',
          'Learnings and next steps': 'Learnings and\nnext steps'}
for name in ['9', '18', '24', '40', '45', '48', '65', '68']:
    s = by_name[name]
    s['bg'] = DIVIDER_BG
    t = find(s['root'], 'Chapter title')
    if t['tx'] in BREAKS:
        set_text(t, BREAKS[t['tx']])
    restyle(t, CHAPTER)
    holder = next(c for c in kids(s['root']) if c is t or find(c, 'Chapter title') is t)
    holder.update(x=EDGE, y=EDGE)
    if holder is not t:
        holder.update(w=1200, h=math.ceil(lines(t) * CHAPTER['lh']))
        t.update(x=0, y=0)
    t.update(w=1200, h=math.ceil(lines(t) * CHAPTER['lh']), ar='H', va='T')

# ── slide headings: ink, 48 / 60 (the hidden 54–59 had them at 50 %) ───
for s in deck['slides']:
    for n in kids(s['root']):
        if n['t'] == 'TEX' and n['k'] == 'Label' and n['y'] == EDGE and styles[n['sg'][0][2]]['sz'] == 48:
            restyle(n, HEADING)

# ── quote and statements: 40 / 52, centred ──────────────────────────────
group = find(root('19'), 'Frame 2087324825')
photo, quote_box = kids(group)
quote, cite = kids(quote_box)
restyle(quote, QUOTE)
quote.update(y=0, h=lines(quote) * QUOTE['lh'])
cite.update(y=quote['h'] + 16)
quote_box.update(y=photo['h'] + 48, h=cite['y'] + cite['h'])
group.update(h=quote_box['y'] + quote_box['h'])
group['y'] = centre(group['h'], heading=False)

for name in ['85', '44']:
    st = find(root(name), 'Statement')
    restyle(st, QUOTE)
    st['h'] = lines(st) * QUOTE['lh']
    st['y'] = centre(st['h'], heading=False)

# ── context cards (16, 17): title 32 / 32, body 20, padding 20, 24 apart ─
for name in ['16', '17']:
    row = find(root(name), 'Context cards')
    cards = kids(row)
    for i, card in enumerate(cards):
        card['x'] = i * (card['w'] + GRID)
        title, body = kids(card, 'Title')[0], kids(card, 'Body')[0]
        restyle(title, CARD_TITLE)
        title.update(x=PAD, y=PAD, w=card['w'] - 2 * PAD, h=CARD_TITLE['lh'], va='T')
        restyle(body, BODY)
        top = PAD + CARD_TITLE['lh'] + 16
        body.update(x=PAD, y=top, w=card['w'] - 2 * PAD, h=card['h'] - PAD - top, va='B')
    row['w'] = cards[-1]['x'] + cards[-1]['w']
    row['y'] = centre(cards[0]['h'], heading=False)

# ── icon cards: 282 × 180, four across, words 24 / 30 ────────────────────
ICON_W = (1200 - 3 * GRID) // 4   # 282
ICON_Y = centre(180)              # business goals and design principles share it


def icon_cards(row):
    for i, card in enumerate(kids(row)):
        icon = next(c for c in kids(card) if c['t'] != 'TEX')
        words = kids(card, 'Body')[0]
        card.update(x=i * (ICON_W + GRID), y=0, w=ICON_W, h=180)
        icon.update(x=PAD, y=PAD)
        restyle(words, WORDS)
        words['tx'] = words['tx'].replace('\n', ' ')
        words.update(x=PAD, y=100, w=ICON_W - 2 * PAD, h=60, ar='H', va='B')
    row.update(w=1200, h=180)


# business goals: 21 is laid out like design principles; 25 adds the question above
q25 = find(root('25'), 'Goal question')
q = kids(q25)[0]
restyle(q, LEAD)
q.update(x=0, y=0, w=LEAD_W, h=60)
q25.update(y=ICON_Y - 48 - 60, w=LEAD_W, h=60)
for name in ['21', '25']:
    outer = find(root(name), 'Frame 2087324826')
    outer.update(y=ICON_Y, h=180)
    inner = kids(outer)[0]
    inner.update(y=0, h=180)
    icon_cards(kids(inner)[0])

# design principles
content = find(root('46'), 'Content')
content.update(y=ICON_Y, h=180)
kids(content)[0].update(y=0, h=180)
icon_cards(find(content, 'Cards'))

# ── step cards: date (meta) + words 24 / 30, padding 20 ──────────────────
# Process (22 → 23): seven equal slots across the 1200 width. On 22 the five
# steps sit in the middle five; on 23 the first three step left and the last
# two step right, and pivot + co-design fit into the gap they open (her ask).
SLOT = (1200 - 6 * CHIP) / 7          # 164.57: "Synthesize" / "hypothesis" are 124 px at 24 px
STEP_H = PAD + 28 + 8 + 60 + PAD      # 136 (words wrap to two lines)
SLOTS = {'22': {'Project kickoff': 1, 'Usability study': 2, 'Synthesize evidence': 3,
                'Design hypothesis': 4, 'Test & hand off': 5},
         '23': {'Project kickoff': 0, 'Usability study': 1, 'Synthesize evidence': 2, 'Pivot': 3,
                'Co-design': 4, 'Design hypothesis': 5, 'Test & hand off': 6}}


def step_card(holder, w):
    """holder is the card, or a wrapper around one 'Process card'."""
    card = kids(holder, 'Process card')[0] if kids(holder, 'Process card') else holder
    for n in (holder, card):
        n.update(w=w, h=STEP_H)
    if card is not holder:
        card.update(x=0, y=0)
    date, words = kids(card, 'Date')[0], kids(card, 'Body')[0]
    restyle(date, META)
    date.update(x=PAD, y=PAD, w=w - 2 * PAD, h=28)
    restyle(words, WORDS)
    words.update(x=PAD, y=PAD + 28 + 8, w=w - 2 * PAD, h=60, ar='H', va='T')


for name, row_name in [('22', 'Frame 35'), ('23', 'Frame 37')]:
    row = find(root(name), row_name)
    row.update(x=EDGE, y=centre(STEP_H), w=1200, h=STEP_H)
    for holder in kids(row):
        holder.update(x=round(SLOTS[name][holder['k']] * (SLOT + CHIP), 2), y=0)
        step_card(holder, round(SLOT, 2))

# co-design: 3 × 2 grid of step cards
steps = find(root('47'), 'Steps')
content = find(root('47'), 'Content')
COL = (1200 - 2 * GRID) // 3          # 384
CO_H = PAD + 28 + 8 + 60 + PAD        # 136 (two lines of words)
for i, card in enumerate(kids(steps)):
    card.update(x=(i % 3) * (COL + GRID), y=(i // 3) * (CO_H + GRID), w=COL, h=CO_H)
    date, words = kids(card, 'Date')[0], kids(card, 'Body')[0]
    restyle(date, META)
    date.update(x=PAD, y=PAD, w=COL - 2 * PAD, h=28)
    restyle(words, WORDS)
    words.update(x=PAD, y=PAD + 28 + 8, w=COL - 2 * PAD, h=60, va='T')
block = 2 * CO_H + GRID
content.update(y=centre(block), h=block)
steps.update(y=0, h=block)

# ── tables: header Bricolage 24 / 31, rows 24 apart, "8 of 9" counts bold ──
table41 = find(root('41'), 'Table')
for t in kids(find(table41, 'Header')):
    restyle(t, TABLE_HEAD)
for row in kids(find(table41, 'Rows')):
    t = kids(kids(row, 'Result')[0], 'Text')[0]
    count = t['tx'].split(' ')[:3]
    if len(count) == 3 and count[1] == 'of' and count[0].isdigit():
        n = len(' '.join(count))
        t['sg'] = [[0, n, styled(TABLE_COUNT)], [n, len(t['tx']), styled(TABLE_ROW)]]
table41['y'] = centre(table41['h'], heading=False)
table41['x'] = EDGE + (1200 - table41['w']) // 2

# where AI belongs (61)
frame = find(root('61'), 'Frame 2087324839')
for t in kids(find(frame, 'Header')):
    restyle(t, TABLE_HEAD)
table_wrap = find(frame, 'Content')
table_wrap['y'] = 31 + GRID
table = find(frame, 'Table')
rows = find(table, 'Rows')
rows['y'] = PAD
for i, r in enumerate(kids(rows)):
    r['c'] = [c for c in kids(r) if c['k'] != 'Divider']
    r.update(y=i * (48 + GRID), h=48)
    for t in kids(r):
        t.update(y=0, h=48, va='T')
        restyle(t, TABLE_ROW)
n = len(kids(rows))
rows['h'] = n * 48 + (n - 1) * GRID
table['h'] = table_wrap['h'] = rows['h'] + 2 * PAD
frame['h'] = table_wrap['y'] + table['h']
frame['y'] = centre(frame['h'])

# ── trade-offs (62): label + text rows ───────────────────────────────────
content = find(root('62'), 'Content')
cards = find(content, 'Cards')
cards['y'] = 0
y = 0
LABEL_W = 333                      # "Full scope vs. one critical workflow", the longest label (measured)
BODY_X = LABEL_W + round((554 - LABEL_W) / 2)   # the gap to the text column, halved (her ask)
for r in kids(cards):
    title, body = kids(r, 'Title')[0], kids(r, 'Body')[0]
    h = lines(body) * 28
    title.update(y=0, h=28)
    body.update(x=BODY_X, y=0, h=h)
    r.update(y=y, h=h)
    y += h + GRID
cards['h'] = content['h'] = y - GRID
content['y'] = centre(content['h'])

# ── lists (66, 67) ───────────────────────────────────────────────────────
for name in ['66', '67']:
    content = find(root(name), 'Content')
    content['y'] = centre(content['h'])

# ── results (64): lead-in sentence, then the stat cards ─────────────────
content = find(root('64'), 'Content')
statement = find(content, 'Statement')
restyle(statement, LEAD)
# her break: "…inspectable evidence showed / promise in helping technicians investigate faults more independently."
set_text(statement, statement['tx'].replace('\n', ' ').replace('showed ', 'showed\n'))
statement.update(y=0, w=1200, h=60)
results = find(content, 'Result cards')
results['y'] = statement['h'] + 48
content['h'] = results['y'] + results['h']
content['y'] = centre(content['h'])

# ── concept / design iterations (50, 51): each screen in a card, caption under it ──
HALF = (1200 - GRID) // 2   # 588
SHOT_W = HALF - 2 * PAD     # 548
for name, shot_h, cap_role, cap_lines in [('50', 349, BODY, 1), ('51', 345, BODY, 2)]:
    content = find(root(name), 'Content')
    screens = find(content, 'Screens')
    cap_h = cap_lines * cap_role['lh']
    card_h = PAD + shot_h + 16 + cap_h + PAD
    for i, col in enumerate(kids(screens)):
        col.update(x=i * (HALF + GRID), y=0, w=HALF, h=card_h, r=4, f=[{'c': CARD_FILL}])
        screen = kids(col, 'Screen')[0]
        screen.update(x=PAD, y=PAD, w=SHOT_W, h=shot_h)
        for img in kids(screen):
            img.update(x=0, y=0, w=SHOT_W, h=shot_h)
        cap = kids(col, 'Caption')[0]
        restyle(cap, cap_role)
        cap.update(x=PAD, y=PAD + shot_h + 16, w=SHOT_W, h=cap_h, va='T')
    screens.update(y=0, w=1200, h=card_h)
    content.update(y=centre(card_h), w=1200, h=card_h)

# ── single screens ──────────────────────────────────────────────────────
for name in ['63', '54', '55', '56', '57', '58', '59']:
    content = find(root(name), 'Content')
    content['y'] = centre(content['h'])
for name in ['54', '55', '56', '57', '58', '59']:
    find(root(name), 'Screen')['r'] = 4

# design system (60): lead-in line, then the screen
summary = find(root('60'), 'Summary')
content = find(root('60'), 'Content')
restyle(summary, LEAD)
summary.update(y=EDGE + 60 + 16, h=30)
below = summary['y'] + summary['h']
content['y'] = round((below + 768) / 2 - content['h'] / 2)

# design iterations C (52) was removed from the deck at her ask (see ORDER below)

# annotated chatbot (39) and competitor analysis (79–81): no heading
group = find(root('39'), 'Group 33066')
group['y'] = centre(group['h'], heading=False)
group['x'] = EDGE + (1200 - group['w']) / 2
# The dotted leaders are drawn in the screenshot and stop at its edge (x 639.4 in the group);
# measured at 3x: their centre lines, relative to the group, and where each one ends.
LEADERS = [(41.7, 641.5), (104.8, 639.5), (185.7, 639.5), (245.5, 637.5), (395.2, 639.5)]
NOTE_LH = 23
group['c'] = [c for c in kids(group) if not c['k'].startswith('Leader')]
for i, (ly, lx) in enumerate(LEADERS):
    note = kids(group, f'Note {i + 1}')[0]
    note['y'] = round(ly - NOTE_LH / 2, 1)                 # first line sits on its leader
    group['c'].append({'k': f'Leader {i + 1}', 't': 'HLN', 'x': lx, 'y': round(ly - 0.7, 1),
                       'w': round(note['x'] - 6 - lx, 1), 'h': 1.4, 'color': INK, 'dash': 1.4})
for name in ['79', '80', '81']:
    for col in kids(root(name)):
        if col['k'].startswith('Method /'):
            tile = kids(col, 'Tile')[0]
            col['y'] = centre(tile['y'] + tile['h'], heading=False)

# ── pivot collage (42, 43): nothing covers the logos; each slide centred ──
def bbox(n):
    """Axis-aligned box of a layer rotated about its top-left corner (CSS rotate, origin 0 0)."""
    a = math.radians(n.get('rot', 0))
    pts = [(n['x'] + px * math.cos(a) - py * math.sin(a), n['y'] + px * math.sin(a) + py * math.cos(a))
           for px, py in [(0, 0), (n['w'], 0), (0, n['h']), (n['w'], n['h'])]]
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    return min(xs), min(ys), max(xs), max(ys)


# the collage as Figma laid it out (42's table + logos; 43 adds the AI UX Playground card)
COLLAGE = {'Criteria table image': (117, 319), 'Logo image 18': (403, 458.5),
           'Logo image 17': (534.9, 456.8), 'Logo image 19': (664.1, 454.2)}
for name in ['42', '43']:
    layers = [c for c in kids(root(name)) if c['t'] != 'NAV']
    for c in layers:
        if c['k'] in COLLAGE:
            c['x'], c['y'] = COLLAGE[c['k']]
    card = find(root(name), 'AI UX Playground')
    if card:
        # 85 % of its Figma size, 24 px clear of the logos (its lowest-left corner), level with them
        card.update(w=363, h=190)
        logos_right = max(bbox(c)[2] for c in layers if c['k'].startswith('Logo'))
        card['x'] = 0
        card['x'] = round(logos_right + GRID - bbox(card)[0], 1)
        card['y'] = 365
    boxes = [bbox(c) for c in layers]
    dx = 640 - (min(b[0] for b in boxes) + max(b[2] for b in boxes)) / 2
    dy = 404 - (min(b[1] for b in boxes) + max(b[3] for b in boxes)) / 2
    for c in layers:
        c['x'] = round(c['x'] + dx, 1)
        c['y'] = round(c['y'] + dy, 1)

# ── usability study (82, 83 – 83.8, 84): participants on the top row ────
# (her mocks): the people sit at the top-left; the cards / table are centred below.
ROW_X = EDGE + (1200 - 794) // 2   # centred (her ask, #23–33)
SIT_X = {'Sitting 1': 0, 'Sitting 2': 45, 'Sitting 3': 90, 'Sitting 4': 134}
STAND_X = {f'Standing {i + 1}': x for i, x in enumerate([472, 509, 547, 584, 621, 658, 695, 732, 771])}
ROW_W = 794


def people(name):
    p = find(root(name), 'Participants')
    p.update(x=ROW_X, y=EDGE, w=ROW_W, h=75)
    for k in kids(p):
        if k['k'] in SIT_X:
            k.update(x=SIT_X[k['k']], y=5, w=34, h=70)
        else:
            k.update(x=STAND_X[k['k']], y=0)
    return p


def nav(name):
    return next(c for c in kids(root(name)) if c['t'] == 'NAV')


CARD_H = 180
BODY_H = 56
# The usability-testing tile from 81 becomes the first card: the laptop fills it, 12 px in.
laptop81 = find(find(root('81'), 'Method / Usability testing'), 'image 47')
SHOT_PAD = 12
shot_h = CARD_H - 2 * SHOT_PAD
shot_w = round(laptop81['w'] / laptop81['h'] * shot_h)
test_w = shot_w + 2 * SHOT_PAD
cards82 = [{'k': 'Card / Usability testing', 't': 'FRA', 'x': ROW_X, 'y': centre(CARD_H), 'w': test_w, 'h': CARD_H,
            'r': 4, 'f': [{'c': CARD_FILL}],
            'c': [dict(copy.deepcopy(laptop81), x=SHOT_PAD, y=SHOT_PAD, w=shot_w, h=shot_h)]}]
w = (ROW_W - test_w - 2 * GRID) // 2
for i, (title, body) in enumerate([('Participants', '9 HVAC technicians and data centre operators'),
                                   ('Recruitment', 'LinkedIn, Reddit, calling Facebook ads')]):
    cards82.append({'k': f'Card / {title}', 't': 'FRA', 'x': ROW_X + test_w + GRID + i * (w + GRID), 'y': centre(CARD_H),
                    'w': w, 'h': CARD_H, 'r': 4, 'f': [{'c': CARD_FILL}], 'c': [
                        text('Title', title, PAD, PAD, w - 2 * PAD, CARD_TITLE['lh'], CARD_TITLE),
                        text('Body', body, PAD, CARD_H - PAD - BODY_H, w - 2 * PAD, BODY_H, BODY, va='B')]})
root('82')['c'] = [nav('82'), people('82'), *cards82]

for name in ['83'] + [f'83.{i}' for i in range(1, 9)]:
    table = copy.deepcopy(table41)
    table.update(x=ROW_X, y=centre(table['h']))
    root(name)['c'] = [nav(name), people(name), table]

root('84')['c'] = [nav('84'), people('84')]

# ── intro: slide 4 reads "How and why design" ───────────────────────────
how = find(root('4'), 'Headline')
if how['tx'] == 'How':
    how['tx'] = 'How and why'
    how['sg'] = [[0, len(how['tx']), how['sg'][0][2]]]
how.update(w=815, h=122)

# ── intro: slide 5's three images, about the same height ────────────────
# The pink drawing matches the "Outside of design" headline (550 → 792);
# the two photos share the space above it, 24 apart.
rail = find(root('13'), 'Rail')
head_top, head_bottom = 550, 792
PHOTO_H = (head_top - GRID - EDGE - GRID) // 2          # 231
column_mid = 1240 - round(272 / 178 * (head_bottom - head_top)) / 2
for k, top, h in [('G3E2 Image', EDGE, PHOTO_H),                  # croissant
                  ('G3E0 Image', EDGE + PHOTO_H + GRID, PHOTO_H), # tablet
                  ('G3E1 Image', head_top, head_bottom - head_top)]:  # pink drawing
    img = find(rail, k)
    w = round(img['w'] / img['h'] * h, 1)
    img.update(x=round(column_mid - w / 2, 1), y=top - rail['y'], w=w, h=h)

# ── deck order: the design section, and the slides she removed ──────────
REMOVED = {'49', '52', '53'}          # Why these features, Design iterations C, Iterations – final design
DESIGN = ['45', '46', '47', '48', '61', '60', '50', '51', '54', '55', '56', '57', '58', '59', '62', '63', '64']
names = [s['name'] for s in deck['slides'] if s['name'] not in REMOVED]
first = names.index('45')
rest = [n for n in names[first:] if n not in DESIGN]
order = names[:first] + DESIGN + rest
deck['slides'] = [by_name[n] for n in order]

json.dump(deck, open(path, 'w'), separators=(',', ':'), ensure_ascii=False)
print('styles', len(styles))
