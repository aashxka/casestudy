"""
Turn the raw Figma layer dumps (section "new", 1870:49704) into src/deck/frames.json.

Usage: python3 scripts/normalize.py <case.json> <intro.json> <public/deck/img dir> <out.json>

- Case-study slides (7 → 68) come straight from Figma, one node tree per frame.
- The intro (1 → 14) is rebuilt from Figma values with one change she asked for:
  the timeline on 3 / 4 / 12 / 13 is ONE continuous rail with even spacing, so
  it can keep scrolling up between slides.
"""
import json, math, os, sys

case_path, intro_path, img_dir, out_path = sys.argv[1:5]
case = json.load(open(case_path))
img_files = {f.split('.')[0]: f for f in os.listdir(img_dir)}
# exact crop transforms (the layer dump rounded them to 2 decimals)
CROPS = json.load(open(os.path.join(os.path.dirname(case_path), 'crops.json')))

styles, style_ix = [], {}

def color(h):
    h = h.lstrip('#')
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    a = int(h[6:8], 16) / 255 if len(h) == 8 else 1
    return f"rgba({r},{g},{b},{round(a, 3)})" if a < 1 else f"#{h[:6]}"

def alpha(h):
    h = h.lstrip('#')
    return int(h[6:8], 16) / 255 if len(h) == 8 else 1

def style_of(st):
    ff = st['ff']; fs = st['fs']
    s = {'sz': st['sz'], 'w': st['fw']}
    if ff == 'Bricolage Grotesque':
        s['f'] = 'b'; s['opsz'] = 96 if fs.startswith('96pt') else 14
    else:
        s['f'] = 'sf'
    lh = st['lh']
    if lh == 'A': s['lh'] = None
    elif isinstance(lh, str) and lh.endswith('%'): s['lh'] = round(st['sz'] * float(lh[:-1]) / 100, 2)
    else: s['lh'] = float(lh)
    ls = st['ls']
    if ls and ls != '0':
        s['ls'] = f"{float(str(ls)[:-1]) / 100}em" if str(ls).endswith('%') else f"{ls}px"
    cols = st['c'] if isinstance(st['c'], list) else [st['c']]
    s['c'] = color(cols[0]) if cols else '#000'
    if st.get('td') == 'UNDERLINE': s['u'] = 1
    if st.get('href'): s['href'] = st['href']
    if st.get('li'): s['li'] = st['li']
    key = json.dumps(s, sort_keys=True)
    if key not in style_ix:
        style_ix[key] = len(styles); styles.append(s)
    return style_ix[key]

def paint(p, name=''):
    if isinstance(p, str):
        return None if alpha(p) == 0 else {'c': color(p)}
    if 'img' in p:
        out = {'src': '/deck/img/' + img_files[p['img']], 'mode': p['sm']}
        if p.get('it'): out['crop'] = CROPS.get(f"{p['img'][:12]}|{name}", p['it'])
        if p.get('o') is not None: out['o'] = p['o']
        return out
    if 'g' in p:
        return {'grad': p['g'], 'stops': [[s, color(c)] for s, c in p['st']], 'gt': p['gt']}
    return None

def node(o, sibling_lists):
    n = {'k': o['n'], 't': o['t'], 'x': o.get('x', 0), 'y': o.get('y', 0), 'w': o['w'], 'h': o['h']}
    if o.get('m'):
        a, b, c, d = o['m']
        n['rot'] = round(math.degrees(math.atan2(b, a)), 3)
    if 'o' in o: n['o'] = o['o']
    if o.get('bm'): n['bm'] = o['bm'].lower().replace('_', '-')
    fills = [q for q in (paint(p, o['n']) for p in (o.get('f') or [])) if q]
    if fills: n['f'] = fills
    if o.get('s'):
        sc = [paint(p) for p in o['s']]
        sc = [q for q in sc if q and 'c' in q]
        if sc: n['st'] = {'c': sc[0]['c'], 'w': o['sw'], 'a': o.get('sa', 'I')}
    if o.get('r'): n['r'] = o['r']
    if o.get('clip'): n['clip'] = 1
    if o.get('fx'):
        sh = []
        for e in o['fx']:
            if e[0] in ('D', 'I'):
                sh.append(f"{'inset ' if e[0]=='I' else ''}{e[1]}px {e[2]}px {e[3]}px {e[4]}px {color(e[5])}")
            elif e[0] == 'L': n['blur'] = e[1]
            elif e[0] == 'B': n['bblur'] = e[1]
        if sh: n['sh'] = ', '.join(sh)
    if o['t'] == 'TEX':
        n['tx'] = o['tx']; n['ar'] = o['ar']
        if o.get('ha'): n['ha'] = o['ha']
        if o.get('va'): n['va'] = o['va']
        if o.get('ps'): n['ps'] = o['ps']
        n['sg'] = [[a, b, style_of(st)] for a, b, st in o['sg']]
        return n
    if o.get('nav'):
        n['t'] = 'NAV'; n['x'] = 40; n['y'] = 756  # one baseline for the nav on every slide
        n['active'] = next(t for t, op in o['nav'] if op >= 0.99)
        return n
    if o['t'] == 'VLN':
        n['color'] = o['color']; n['dash'] = o['dash']
        return n
    if o['t'] == 'IMG_RAW':
        n['src'] = o['src']
        return n
    if o.get('A') == 'png':
        n['t'] = 'IMG'; n['src'] = f"/deck/asset/{o['id'].replace(':', '-')}.png"; n.pop('f', None)
        return n
    if o.get('A') == 'svg':
        n['t'] = 'ICON'; n['icon'] = 'fail27' if o['h'] > 20 else 'fail16'
        return n
    if o.get('c') is not None:
        kids = o['c']
        if o['t'] == 'GRO':
            # Figma group children live in the group's parent space; make them group-relative
            kids = [dict(c, x=c.get('x', 0) - o['x'], y=c.get('y', 0) - o['y']) for c in kids]
        n['c'] = [node(c, None) for c in kids]
    return n

def number_lists(n):
    """Ordered-list text nodes that sit side by side keep counting (1., 2., 3. …)."""
    kids = n.get('c') or []
    count = 0
    for c in kids:
        if c['t'] == 'TEX' and any(styles[s].get('li') == 'ORDERED' for _, _, s in c['sg']):
            count += 1; c['start'] = count
        number_lists(c)

def section_of(root):
    for c in root.get('c') or []:
        if c['t'] == 'NAV': return c['active']
    return None

slides = []
INK = '#ffb5ee'
SF = lambda w, c: {'ff': 'SF Pro', 'fs': 'Medium' if w == 510 else 'Regular', 'sz': 20, 'fw': w, 'lh': 28, 'ls': 0, 'c': [c]}
HEAD = lambda c: {'ff': 'Bricolage Grotesque', 'fs': '96pt ExtraBold', 'sz': 120, 'fw': 800, 'lh': '101%', 'ls': 0, 'c': [c]}

def text(name, tx, x, y, w, h, st, ar='H', ha=None, va=None):
    o = {'n': name, 't': 'TEX', 'x': x, 'y': y, 'w': w, 'h': h, 'tx': tx, 'ar': ar, 'sg': [[0, len(tx), st]]}
    if ha: o['ha'] = ha
    if va: o['va'] = va
    return o

def img(name, hash_, x, y, w, h, r=None, crop=None, mode='FILL', rot=None, fx=None):
    p = {'img': hash_, 'sm': mode}
    if crop: p['it'] = crop
    o = {'n': name, 't': 'REC', 'x': x, 'y': y, 'w': w, 'h': h, 'f': [p]}
    if r: o['r'] = r
    if rot is not None: o['m'] = rot
    if fx: o['fx'] = fx
    return o

# ── The continuous intro timeline ─────────────────────────────────────────
PAGE, PITCH, FOCUS = 832, 176, 70           # one screen per slide, even spacing (last photo clears the counter)
LINE_X, DOT_X, TEXT_R, IMG_X = 977.85, 972.11, 951, 1002
groups = [
    [  # slide 3 — background (frame 3 copy, photos 38–41)
        ("MS Human Centered Design + Engineering ", 253.37, "2026", ('4d1466a428a09c6cdc6e72647934d0b48236f425', 213.57, 142.38, None, 'FILL')),
        ("Sound Transit - \nCapstone", 294, "2026", ('1bec1f29f94622380722eaf8bbd66990ccbe35ae', 213.57, 142.38, None, 'FILL')),
        ("Verdigris - \nProduct Design Apprentice", 293.18, "2025", ('034be97009935f6eceef9f7027c159cacf8e6aeb', 213.57, 142.38, None, 'FILL')),
        ("Elastic Path - \nUX Designer", 294, "2022 - 2024", ('0ec78acfd8e8e9b7e2cdbcc18edfdb1181ffbb3e', 213.57, 142.38, None, 'FILL')),
    ],
    [  # slide 4 — how design
        ("Sociology", 253.37, None, ('1a2be1a85689ebb835358c4469ff3adc66897e52', 106.67, 102.98, None, 'FILL')),
        ("Photography", 253.37, None, ('676f409e9a73027df3e393dd94089f18d63aa1c6', 100.59, 82.1, [1, 0, 0, 0, 0.81618, 0.07721], 'CROP')),
    ],
    [  # slide 12 — why design
        ("Love technology, simplicity, making technology usable.", 397, None, None),
        ("Collaborating with creative + logical thinkers challenges me the most → environment i have most fun in.", 492, None, None),
    ],
    [  # slide 13 — outside of design
        (None, 0, None, ('1371386b1bc78fc0a2b67413817cd10448a18d92', 193.63, 146.45, [0.72711, 0, 0.1369, 0, 0.97903, 0.00002], 'CROP', [1, -0.02, 0.02, 1], ['D', 0, 1.88, 3.76, 0, '#00000029'])),
        (None, 0, None, ('e7a2cb9c9a92561fc02f9131199d0246325c12af', 200.26, 154.05, None, 'FILL', None, ['D', 0, 2.46, 3.45, 0, '#00000010'])),
        (None, 0, None, ('bc0637df749eb0ad45fd22adaba35d085ff3c41d', 116.13, 148.13, None, 'FILL', [1, -0.01, 0.01, 1], ['D', 0, 1.97, 3.94, 0, '#00000029'])),
    ],
]
rail_kids = [{'n': 'Line', 't': 'VLN', 'x': LINE_X - 0.38, 'y': -15, 'w': 0.77, 'h': PAGE * 4 + 400, 'color': INK, 'dash': 1.53}]
for gi, entries in enumerate(groups):
    for ei, e in enumerate(entries):
        top = gi * PAGE + FOCUS + ei * PITCH
        tag = f"G{gi}E{ei}"
        rail_kids.append({'n': f'{tag} Dot', 't': 'ELL', 'x': DOT_X, 'y': top, 'w': 11.48, 'h': 11.48, 'f': [INK]})
        title, tw, year, im = e
        if title:
            lines = title.count('\n') + 1 if '\n' in title else (3 if tw >= 490 else (2 if len(title) > 26 else 1))
            rail_kids.append(text(f'{tag} Title', title, TEXT_R - tw, top, tw, 28 * lines, SF(510, INK), 'H', 'R'))
        if year:
            rail_kids.append(text(f'{tag} Year', year, TEXT_R - 294, top + 74.37, 294, 28, SF(400, INK), 'H', 'R'))
        if im:
            h_, w_, hh, crop, mode = im[:5]
            rot = im[5] if len(im) > 5 else None
            fx = [im[6]] if len(im) > 6 and im[6] else None
            r = 6.12 if gi == 0 else (3.94 if gi == 3 else None)
            rail_kids.append(img(f'{tag} Image', h_, IMG_X, top, w_, hh, r, crop, mode, rot, fx))

def rail(group):
    return {'n': 'Rail', 't': 'FRA', 'x': 0, 'y': -group * PAGE, 'w': 1280, 'h': PAGE * 4, 'c': rail_kids}

label = text('Label', 'Aashika', 40, 28, 74, 28, SF(400, INK), 'W', None, 'B')
headline = lambda tx, w: text('Headline', tx, 40, 550, w, 242, HEAD(INK), 'H', None, 'B')
frame = lambda bg, kids: {'n': 'frame', 't': 'FRA', 'w': 1280, 'h': 832, 'f': [bg], 'clip': 1, 'c': kids}

card = lambda name, y, src_id, cap, h: {'n': name, 't': 'FRA', 'x': 773, 'y': y, 'w': 467.4, 'h': 349.4, 'c': [
    {'n': 'Tray', 't': 'IMG_RAW', 'x': 0, 'y': 0, 'w': 467.4, 'h': h, 'src': f'/deck/asset/{src_id}.png', 'r': 16},
    text('Caption', cap, 0, 321.37, 441.28, 28, SF(510, '#ffffff'), 'H')]}

intro = [
    ('1', '#4c0b39', frame('#ffb5ee', [text('Greeting', 'Hi, Rebecca and Terence!', 40, 40, 778, 242, HEAD('#4c0b39'), 'H', None, 'B')])),
    ('2', INK, frame('#4c0b3a', [headline('I’m \nAashika.', 778)])),
    ('3', INK, frame('#4c0b3a', [headline('I’m \nAashika.', 778), rail(0)])),
    ('4', INK, frame('#4c0b3a', [label, headline('How design', 557), rail(1)])),
    ('12', INK, frame('#4c0b3a', [label, headline('Why design', 557), rail(2)])),
    ('13', INK, frame('#4c0b3a', [label, headline('Outside of design', 557), rail(3)])),
    ('14', '#ffffff', frame('#1b1b1b', [
        text('Headline', 'Case studies', 40, 40, 524, 225, HEAD('#ffffff'), 'N'),
        {'n': 'Cards', 't': 'FRA', 'x': 0, 'y': 0, 'w': 1280, 'h': 832, 'c': [
            card('Card 1', 40, '1870-6726', 'Chatbot to investigative AI', 309.8),
            card('Card 2', 442.5, '1870-7058', 'Improved product creation workflow', 309.9)]}])),
]

def finish(name, ink, raw, section):
    root = node(raw, None)
    # IMG_RAW passes through untouched
    def fix(n):
        if n['t'] == 'IMG_RAW': n['t'] = 'IMG'
        for c in n.get('c') or []: fix(c)
    fix(root)
    number_lists(root)
    bg = root.get('f', [{'c': '#ffffff'}])[0]['c']
    root.pop('f', None)
    root['x'] = 0; root['y'] = 0
    slides.append({'name': name, 'bg': bg, 'ink': ink, 'section': section, 'root': root})

for name, ink, raw in intro:
    finish(name, ink, raw, 'case studies' if name == '14' else 'intro')
sec = 'case studies'
for name in case['order']:
    raw = case['frames'][name]
    s = None
    for c in raw.get('c') or []:
        if c.get('nav'): s = next(t for t, op in c['nav'] if op >= 0.99)
    sec = s or sec
    finish(name, '#1b1b1b', raw, sec)

json.dump({'styles': styles, 'slides': slides}, open(out_path, 'w'), separators=(',', ':'))
print('slides', len(slides), 'styles', len(styles), 'bytes', os.path.getsize(out_path))
print([(s['name'], s['section']) for s in slides][::6])
