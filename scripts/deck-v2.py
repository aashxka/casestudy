"""
Deck v2 (2026-11-29): her restyle in Figma file UhlPIoSnmFo6uv8v8ZWf5K, section 18:25204.

Usage: python3 scripts/deck-v2.py

Inputs (all committed, so the output is reproducible):
  scripts/figma-dump/v1-frames.json   the deck before this pass (Figma section "new" + deck-rules.py + hand edits)
  scripts/figma-dump/v2/dump-*.json   compact layer dumps of her new frames (use_figma)
Outputs:
  src/deck/frames.json                intro + Verdigris case study
  src/deck/elastic-path.json          the product creation case study (Elastic Path), from her frames 165–191

What it does (DESIGN_SYSTEM.md → "Theme v2"):
  - the intro, case-study cards and title pages come from her new frames;
  - Verdigris keeps every slide and motion it had, recoloured to her theme
    (dividers #073838 with #A5F8F5 titles, slides #E1EEF1, cards #073838 with
    #A5F8F5 words), in her new order, minus the slides she dropped;
  - every card: 24 px padding, 24 px between cards (process chips included);
  - user goals / user pains (her new slides) after co-design;
  - Elastic Path: her frames in her order, on the deck's type and layout rules;
  - each case study ends on a "Thank you" in its own theme.
"""
import copy, json, math, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V1 = json.load(open(f'{ROOT}/scripts/figma-dump/v1-frames.json'))
DUMPS = [json.load(open(f'{ROOT}/scripts/figma-dump/v2/dump-{i}.json')) for i in range(1, 5)]
IMG = {f.split('.')[0]: f for f in os.listdir(f'{ROOT}/public/deck/img')}

EDGE, GAP, PAD = 40, 24, 24
NAV_Y = 768
HEAD_BOTTOM = EDGE + 60          # a one-line heading (48 / 60) ends here

V = dict(dark='#073838', accent='#a5f8f5', light='#e1eef1', ink='#073838', ink50='rgba(7,56,56,0.7)',
         soft='#e1eef1', chip='#99d3e2', rule='rgba(225,238,241,0.2)')
EP = dict(dark='#4c0b3a', accent='#ffb5ee', light='#f1e1ec', ink='#4c0b3a', ink50='rgba(76,11,58,0.7)',
          soft='#f1e1ec', chip='#faa1d7', rule='rgba(241,225,236,0.2)')
CARD_R = 8
# Secondary text is 70 % ink (not 50 %): on the tinted pages 50 % measured 2.8:1; 70 % is 4.8:1, the value
# her role labels already use. The nav keeps its 50 % rule.
# dark line art on a dark card → light line art (her icons are ~#E0E0F0); `screen` drops the inverted white paper
INVERT = dict(filter='invert(1)', bm='screen', o=0.9)


# ── styles ───────────────────────────────────────────────────────────────
class Styles:
    def __init__(self, base=None):
        self.list = base if base is not None else []
        self.ix = {json.dumps(s, sort_keys=True): i for i, s in enumerate(self.list)}

    def add(self, s):
        s = {k: v for k, v in s.items() if v is not None}
        key = json.dumps(s, sort_keys=True)
        if key not in self.ix:
            self.ix[key] = len(self.list)
            self.list.append(s)
        return self.ix[key]


def roles(T):
    """The deck's type roles (DESIGN_SYSTEM.md → Type) in one theme's colours."""
    a, ink = T['accent'], T['ink']
    return {
        'chapter': dict(f='b', sz=72, w=600, lh=78.48, ls='-0.02em', c=a, opsz=14),
        'title_page': dict(f='b', sz=72, w=500, lh=78.48, ls='-0.02em', c=a, opsz=14),
        'title_sub': dict(f='sf', sz=24, w=400, lh=32, c=a),          # regular (her ask, 2026-11-30)
        'title_meta': dict(f='sf', sz=24, w=400, lh=32, c=a),
        'role_label': dict(f='sf', sz=20, w=510, lh=28, c=rgba(a, 0.7)),
        'role_value': dict(f='sf', sz=20, w=510, lh=28, c=a),
        'heading': dict(f='b', sz=48, w=500, lh=60, c=ink, opsz=14),
        'quote': dict(f='b', sz=40, w=500, lh=52, ls='-0.02em', c=ink, opsz=14),
        'lead': dict(f='sf', sz=24, w=400, lh=32, c=ink),
        'body': dict(f='sf', sz=20, w=400, lh=28, c=ink),
        'cite': dict(f='sf', sz=24, w=400, lh=32, c=ink),
        'label': dict(f='b', sz=20, w=400, lh=31, ls='0.01em', c=ink, opsz=14),
        'card_label': dict(f='b', sz=20, w=400, lh=31, ls='0.01em', c=a, opsz=14),
        'card_body': dict(f='sf', sz=24, w=400, lh=32, c=a),
        # her round 2: the words in icon and step cards are SF Pro 20; the dates are the words' colour at 50 %
        # 2026-11-30: card words are the process words' style at body size, 24 / 32 (business goals, principles,
        # co-design, user goals / pains). The process chips keep 20 px (five must fit on one line) at 32 line height.
        'words': dict(f='sf', sz=24, w=510, lh=32, c=a),
        'step_date': dict(f='sf', sz=20, w=400, lh=28, c=rgba(a, 0.5)),
        'step_words': dict(f='sf', sz=20, w=510, lh=32, c=a),
        'chip_date': dict(f='sf', sz=20, w=400, lh=28, c=rgba(ink, 0.5)),
        'chip_words': dict(f='sf', sz=20, w=510, lh=32, c=ink),
        'table_head': dict(f='b', sz=24, w=500, lh=31, c=a, opsz=14),
        'table_head_out': dict(f='b', sz=24, w=500, lh=31, c=ink, opsz=14),
        'table_row': dict(f='sf', sz=16, w=400, lh=24, c=T['soft']),
        'table_count': dict(f='sf', sz=16, w=600, lh=24, c=T['soft']),
        'pill': dict(f='sf', sz=20, w=400, lh=28, c=T['dark']),
        'diagram': dict(f='b', sz=28, w=500, lh=28, c=T['dark'], opsz=14),
        'chip_ui': dict(f='sf', sz=20, w=400, lh=28, c=a),
        'arrow': dict(f='b', sz=34, w=400, lh=34, c=ink, opsz=14),
    }


def rgba(hex_, a):
    h = hex_.lstrip('#')
    return f"rgba({int(h[0:2], 16)},{int(h[2:4], 16)},{int(h[4:6], 16)},{a})"


def color(h):
    h = h.lstrip('#')
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    a = int(h[6:8], 16) / 255 if len(h) == 8 else 1
    return f"rgba({r},{g},{b},{round(a, 3)})" if a < 1 else f"#{h[:6]}"


# ── node helpers ─────────────────────────────────────────────────────────
def text(k, tx, x, y, w, h, st, va='T', ha=None, ar='H'):
    n = {'k': k, 't': 'TEX', 'x': x, 'y': y, 'w': w, 'h': h, 'tx': tx, 'ar': ar, 'va': va, 'sg': [[0, len(tx), st]]}
    if ha:
        n['ha'] = ha
    return n


def box(k, x, y, w, h, fill=None, r=None, kids=None, **extra):
    n = {'k': k, 't': 'FRA', 'x': x, 'y': y, 'w': w, 'h': h}
    if fill:
        n['f'] = [{'c': fill}]
    if r:
        n['r'] = r
    if kids is not None:
        n['c'] = kids
    n.update(extra)
    return n


def image(k, src, x, y, w, h, r=None, mode='FILL', crop=None, **extra):
    p = {'src': src, 'mode': mode}
    if crop:
        p['crop'] = crop
    n = {'k': k, 't': 'REC', 'x': x, 'y': y, 'w': w, 'h': h, 'f': [p]}
    if r:
        n['r'] = r
    n.update(extra)
    return n


def find(n, k):
    if n.get('k') == k:
        return n
    for c in n.get('c') or []:
        r = find(c, k)
        if r:
            return r


def kids(n, k=None):
    return [c for c in n.get('c') or [] if k is None or c['k'] == k]


def walk(n, fn, chain=()):
    fn(n, chain)
    for c in n.get('c') or []:
        walk(c, fn, chain + (n,))


def lines(n):
    return n['tx'].rstrip('\n').count('\n') + 1


def restyle(n, role, ST):
    """Give a text layer a role, keeping its links, underline and list markers."""
    n['sg'] = [[a, b, ST.add(dict(role, **{k: ST.list[i][k] for k in ('u', 'href', 'li') if k in ST.list[i]}))]
               for a, b, i in n['sg']]


def recolor(n, c, ST):
    n['sg'] = [[a, b, ST.add(dict(ST.list[i], c=c))] for a, b, i in n['sg']]


def nav(active, T, on_dark, items=None):
    n = {'k': 'Section navigation', 't': 'NAV', 'x': EDGE, 'y': NAV_Y, 'w': 997 if items else 752, 'h': 24,
         'active': active, 'color': T['accent'] if on_dark else T['ink']}
    if items:
        n['items'] = items
    return n


def centre(h, top=HEAD_BOTTOM):
    """Content sits midway between the title row (or the top edge) and the nav."""
    return round((top + NAV_Y) / 2 - h / 2)


def slide(name, bg, ink, section, kids_):
    return {'name': name, 'bg': bg, 'ink': ink, 'section': section,
            'root': {'k': name, 't': 'FRA', 'x': 0, 'y': 0, 'w': 1280, 'h': 832, 'clip': 1, 'c': kids_}}


# ── her Figma dumps → nodes ──────────────────────────────────────────────
def resolve(o, prev):
    """The dump writes {n, eq: 1} for a layer identical to the previous frame's; put it back."""
    if not o.get('c'):
        return o
    before, seen = {}, {}
    for c in (prev or {}).get('c') or []:
        i = seen[c['n']] = seen.get(c['n'], -1) + 1
        before[f"{c['n']}#{i}"] = c
    seen, out = {}, []
    for c in o['c']:
        i = seen[c['n']] = seen.get(c['n'], -1) + 1
        p = before.get(f"{c['n']}#{i}")
        out.append(copy.deepcopy(p) if c.get('eq') else resolve(c, p))
    o['c'] = out
    return o


# the order each dump walked its frames ("same as the previous frame" means this one)
DUMP_ORDER = [['1', '2', '136', '137', '138', '139', '140'],
              ['163', '164', '147', '165', '166', '167', '168', '169', '170', '171'],
              ['177', '172', '173', '174', '178', '175', '179', '180', '181', '182'],
              ['183', '184', '185', '186', '187', '188', '189', '190', '192', '191', '146', '145']]
RAW, RAW_ST = {}, {}
for d, order in zip(DUMPS, DUMP_ORDER):
    assert sorted(order) == sorted(d['frames']), order
    prev = None
    for name in order:
        RAW[name] = resolve(d['frames'][name], prev)
        RAW_ST[name] = d['ST']
        prev = RAW[name]


def parse_style(sv):
    fam, sty, sz, w, lh, ls, fills, deco, case, href, li, _ = sv.split('|')
    sz = float(sz)
    s = {'f': 'b' if fam.startswith('Bricolage') else 'sf', 'sz': int(sz) if sz == int(sz) else sz, 'w': int(w)}
    if s['f'] == 'b':
        s['opsz'] = 96 if sty.startswith('96pt') else 14
    s['lh'] = None if lh == 'A' else round(sz * float(lh[:-1]) / 100, 2) if lh.endswith('%') else float(lh)
    if ls != '0':
        s['ls'] = f"{float(ls[:-1]) / 100}em" if ls.endswith('%') else f"{ls}px"
    cols = json.loads(fills)
    s['c'] = color(cols[0]) if cols and isinstance(cols[0], str) else '#000000'
    if deco == 'UNDERLINE':
        s['u'] = 1
    if href:
        s['href'] = href
    if li:
        s['li'] = li
    return s, case


def img_src(h):
    return '/deck/img/' + IMG[h]


def conv(o, frame, ST, off=(0, 0)):
    """One raw layer → a deck node (render.tsx). Groups' children are in the frame's space: made relative."""
    t = o['t']
    if o.get('nav') is not None:
        return None
    n = {'k': o['n'], 't': t, 'x': round(o.get('x', 0) - off[0], 2), 'y': round(o.get('y', 0) - off[1], 2), 'w': o['w'], 'h': o['h']}
    if o.get('m'):
        a, b, _, _ = o['m']
        n['rot'] = round(math.degrees(math.atan2(b, a)), 3)
    if 'o' in o:
        n['o'] = o['o']
    if t in ('LIN', 'VEC') and o['h'] == 0 and o.get('s'):
        # a straight stroke: a thin bar centred on the line
        sw = o['sw']
        rot = math.radians(n.get('rot', 0))
        n.update(t='REC', h=sw, x=round(n['x'] + math.sin(rot) * sw / 2, 2), y=round(n['y'] - math.cos(rot) * sw / 2, 2),
                 f=[{'c': color(o['s'][0])}])
        return n
    fills = []
    for p in o.get('f') or []:
        if isinstance(p, str):
            if len(p) == 9 and p.endswith('00'):
                continue
            fills.append({'c': color(p)})
        elif 'img' in p:
            q = {'src': img_src(p['img']), 'mode': p['sm']}
            if p.get('it'):
                q['crop'] = p['it']
            if p.get('o') is not None:
                q['o'] = p['o']
            fills.append(q)
    if fills:
        n['f'] = fills
    if o.get('s'):
        st = {'c': color(o['s'][0]), 'w': o['sw'], 'a': o.get('sa', 'I')}
        if o.get('dash'):
            st['dash'] = o['dash']
        n['st'] = st
    if o.get('r'):
        n['r'] = o['r']
    if o.get('clip'):
        n['clip'] = 1
    if o.get('fx'):
        sh = [f"{e[1]}px {e[2]}px {e[3]}px {e[4]}px {color(e[5])}" for e in o['fx'] if e[0] == 'D']
        if sh:
            n['sh'] = ', '.join(sh)
    if t == 'TEX':
        sg = o['sg'] if isinstance(o['sg'], list) else [[0, len(o['tx']), o['sg']]]
        tx = o['tx']
        out = []
        for a, b, i in sg:
            s, case = parse_style(RAW_ST[frame][i])
            if case == 'LOWER':
                tx = tx[:a] + tx[a:b].lower() + tx[b:]
            out.append([a, b, ST.add(s)])
        n.update(tx=tx, ar=o['ar'], sg=out)
        for k in ('ha', 'va', 'ps'):
            if o.get(k):
                n[k] = o[k]
        return n
    if o.get('A') == 'png':
        n.update(t='IMG', src=f"/deck/asset/{o['id'].replace(':', '-')}.png")
        n.pop('f', None)
        return n
    if o.get('c') is not None:
        sub = (o['x'], o['y']) if t == 'GRO' else (0, 0)
        n['c'] = [k for k in (conv(c, frame, ST, sub) for c in o['c']) if k]
    if t in ('INS', 'GRO'):
        n['t'] = 'FRA' if t == 'INS' else 'GRO'
    return n


def raw(frame, *path):
    """A layer of one of her frames, by name path."""
    n = RAW[frame]
    for k in path:
        n = next(c for c in n['c'] if c['n'] == k)
    return n


def bbox(nodes):
    def one(n):
        a = math.radians(n.get('rot', 0))
        pts = [(n['x'] + px * math.cos(a) - py * math.sin(a), n['y'] + px * math.sin(a) + py * math.cos(a))
               for px, py in [(0, 0), (n['w'], 0), (0, n['h']), (n['w'], n['h'])]]
        return min(p[0] for p in pts), min(p[1] for p in pts), max(p[0] for p in pts), max(p[1] for p in pts)
    bs = [one(n) for n in nodes]
    return min(b[0] for b in bs), min(b[1] for b in bs), max(b[2] for b in bs), max(b[3] for b in bs)


def shift(nodes, dx, dy):
    for n in nodes:
        n['x'] = round(n['x'] + dx, 2)
        n['y'] = round(n['y'] + dy, 2)


def centre_block(nodes, top=HEAD_BOTTOM, x=True):
    """Centre a group of layers between the title row and the nav (and on the page, when x)."""
    x0, y0, x1, y1 = bbox(nodes)
    dy = (top + NAV_Y) / 2 - (y0 + y1) / 2
    dx = 640 - (x0 + x1) / 2 if x else 0
    shift(nodes, dx, dy)


# ════════════════════════════════════════════════════════════════════════
#  Intro + Verdigris (frames.json)
# ════════════════════════════════════════════════════════════════════════
VS = Styles(V1['styles'])
R = roles(V)
OLD = {s['name']: s for s in V1['slides']}
PINK, PLUM = '#ffb5ee', '#4c0b39'
HEADLINE = VS.add(dict(f='b', sz=120, w=800, lh=121.2, c=PLUM, opsz=96))


def intro(name, kids_, ink=PLUM, bg=PINK, section='intro'):
    return slide(name, bg, ink, section, kids_)


def drawing(k, frame, layer, **extra):
    n = conv(raw(frame, layer), frame, VS)
    n['k'] = k
    n.update(extra)
    return n


# 1 · "Hi, Rebecca and Terence!" — rises from its own baseline when the deck opens
s1 = intro('1', [text('Headline', 'Hi, Rebecca and Terence!', 40, 40, 778, 242, HEADLINE, va='B')])

# 2 · "I'm Aashika." + the timeline along the top
tl = raw('2')
line = conv(next(c for c in tl['c'] if c['n'] == 'Line 1'), '2', VS)
stops = [conv(c, '2', VS) for c in tl['c'] if c['n'].startswith('Frame 20873248')]
for i, s in enumerate(stops):
    s['k'] = f'Stop {i + 1}'
timeline = box('Timeline', 40, 45, 1200, 164, kids=[])
for n in [line, *stops]:
    n['x'] = round(n['x'] - 40, 2)
    n['y'] = round(n['y'] - 45, 2)
    timeline['c'].append(n)
def fix_text(n, chain):
    if n['t'] == 'TEX' and n['tx'] == 'Verdigirs':
        n['tx'] = 'Verdigris'
walk(timeline, fix_text)
s2 = intro('2', [timeline, text('Headline', 'I’m Aashika.', 462, 671, 778, 121, HEADLINE, va='B', ha='R')])

# 4 · How and why design? — her three drawings down the left (1 → 2 → 3, 180 ms apart)
DRAW = [('Drawing 1', 'IMG_3561 1'), ('Drawing 2', 'IMG_3562 1'), ('Drawing 3', 'IMG_3563 1')]
d4 = [drawing(k, '136', layer) for k, layer in DRAW]
d4[0]['y'] = EDGE           # it sat at 26; 40 px from every edge
s4 = intro('4', [*d4, text('Headline', 'How and why design?', 462, 550, 778, 242, HEADLINE, va='B', ha='R')])

# 13 · Outside of design — the drawings fade back, the photos and the jiu-jitsu drawing arrive
d13 = [drawing(k, '137', layer, o=0.2) for k, layer in DRAW]
d13[0].update(y=EDGE, f=d4[0]['f'])     # the same drawing as on 4, faded
new13 = [drawing('Drawing 4', '137', 'image 48'), drawing('Photo 1', '137', 'IMG_1980 1'), drawing('Photo 2', '137', 'image 36')]
new13[2].pop('sh', None)     # the Kindle: no drop shadow (her ask, 2026-11-30)
s13 = intro('13', [*d13, *new13, text('Headline', 'Outside of design', 462, 550, 778, 242, HEADLINE, va='B', ha='R')])

# 14 · the two case studies; each card opens its study
CARD_TITLE = dict(f='b', sz=48, w=600, lh=48.48, ls='-0.01em', opsz=14)
cards = box('Cards', 0, 0, 1280, 832, kids=[
    box('Card 1', 40, 40, 580, 752, V['dark'], CARD_R, clip=1, c=[
        text('Title', 'Chatbot to\ninvestigative AI', 24, 24, 532, 97, VS.add(dict(CARD_TITLE, c=V['accent']))),
        {'k': 'Screen', 't': 'IMG', 'x': 0, 'y': 142, 'w': 546, 'h': 610, 'src': '/deck/asset/1-8846.png'}]),
    box('Card 2', 660, 40, 580, 752, EP['dark'], CARD_R, clip=1, c=[
        text('Title', 'Improved product\ncreation workflow', 24, 24, 532, 97, VS.add(dict(CARD_TITLE, c=EP['accent']))),
        {'k': 'Screen', 't': 'IMG', 'x': 0, 'y': 140, 'w': 580, 'h': 612, 'src': '/deck/asset/1-13696.png'}]),
])
s14 = intro('14', [cards], ink='#ffffff', bg='#1b1b1b', section='case studies')


# Role / team rows: label (70 %) then value, 8 apart, 12 between rows, the block flush with the bottom-right
# corner. Widths measured in SF Pro Text Medium 20 (the deck's font), so the block ends at 1240 exactly.
ROW_W = {'Role': 42, 'Team': 52, 'Project': 68, 'Timeline': 81, 'Platform': 82,
         'Product Designer, Prototyper': 279, '3 graduate teammates, Head of Product, Developer, CTO': 543,
         'Industry Sponsored': 188, '3 months': 90, 'End-to-end UX Researcher and Designer': 389,
         'PM, Developers, Tech Lead': 258, 'B2B Commerce SaaS': 202}


def role_rows(rows, ST, RR):
    out, w = [], 0
    for i, (label, value) in enumerate(rows):
        lw, vw = ROW_W[label], ROW_W[value]
        out.append(box(f'Row / {label}', 0, i * 40, lw + 8 + vw, 28, kids=[
            text('Label', label, 0, 0, lw, 28, ST.add(RR['role_label']), ar='W'),
            text('Value', value, lw + 8, 0, vw, 28, ST.add(RR['role_value']), ar='W')]))
        w = max(w, lw + 8 + vw)
    h = len(rows) * 40 - 12
    return box('Role', 1240 - w, 792 - h, w, h, kids=out)


def title_pages(T, ST, RR, names, title, sub, company, panel, rows, section, sub_box=None):
    """Title page (image panel on the right) → role / team (bottom right). Title and company stay put."""
    head = text('Title', title, EDGE, EDGE, 580, 157, ST.add(RR['title_page']))      # two lines of 78.48
    comp = text('Company', company, EDGE, 760, 400, 32, ST.add(RR['title_meta']))
    kept = [head, comp]
    if sub:
        sx, sy, sw, sh = sub_box
        kept.append(text('Subtitle', sub, sx, sy, sw, sh, ST.add(RR['title_sub'])))
    a = slide(names[0], T['dark'], T['accent'], section, [*copy.deepcopy(kept),
              image('Panel', panel, 660, EDGE, 580, 752, CARD_R)])
    b = slide(names[1], T['dark'], T['accent'], section, [*copy.deepcopy(kept), role_rows(rows, ST, RR)])
    return a, b


# subtitle 24 under the title (her ask, 2026-11-30: 24 between them; Verdigris gets one in the style of EP's)
SUB_Y = EDGE + 157 + 24
s7, s15 = title_pages(V, VS, R, ('7', '15'), 'Chatbot to investigative AI',
                      'Designing a 0-1 AI assistant so data centre technicians can resolve issues faster', 'Verdigris Technologies',
                      '/deck/asset/1-10977.png', [('Role', 'Product Designer, Prototyper'),
                      ('Team', '3 graduate teammates, Head of Product, Developer, CTO'), ('Project', 'Industry Sponsored'),
                      ('Timeline', '3 months')], 'case studies', (EDGE, SUB_Y, 580, 64))

# ── Verdigris: her theme on every slide that stays ───────────────────────
KEEP = ['9', '16', '17', '18', '20', '19', '21', '22', '79', '80', '81', '83'] + [f'83.{i}' for i in range(1, 9)] + ['84', '85', '39', '41', '42', '43', '44', '23',
        '45', '46', '47', '163', '164', '48', '61', '62', '50', '51', '54', '55', '56', '57', '58', '59', '63', '64',
        '65', '66', '67', '68']
DIVIDERS = {'9', '18', '45', '48', '65', '68'}
LIGHT_CARD = {'rgba(211,238,245,0.502)', 'rgba(211,238,245,0.5)'}
INK_OUT = {'#1b1b1b': V['ink'], 'rgba(27,27,27,0.502)': V['ink50'], 'rgba(27,27,27,0.5)': V['ink50']}
INK_IN = {'#1b1b1b': V['accent'], 'rgba(27,27,27,0.502)': V['soft'], 'rgba(27,27,27,0.5)': V['soft']}


def theme(s):
    """Her colours: dividers dark with aqua titles; slides pale with teal ink; cards dark with aqua words."""
    divider = s['name'] in DIVIDERS
    s['bg'] = V['dark'] if divider else V['light']
    s['ink'] = V['accent'] if divider else V['ink']

    def paint(n, chain):
        for p in n.get('f') or []:
            if p.get('c') in LIGHT_CARD:
                p['c'] = V['rule'] if n['k'] == 'Rule' else V['dark']
                if n.get('r') in (4, 16):
                    n['r'] = CARD_R
        if n['t'] == 'NAV':
            n['color'] = V['accent'] if divider else V['ink']
        if n['t'] == 'HLN':
            n['color'] = V['ink']

    def ink(n, chain):
        if n['t'] != 'TEX':
            return
        inside = any(p.get('c') == V['dark'] for a in chain for p in a.get('f') or [])
        table = inside or divider
        m = INK_IN if table else INK_OUT
        n['sg'] = [[a, b, VS.add(dict(VS.list[i], c=m.get(VS.list[i]['c'], VS.list[i]['c'])))] for a, b, i in n['sg']]

    walk(s['root'], paint)
    walk(s['root'], ink)
    if divider:
        for n in kids(s['root']):
            if n['t'] == 'TEX':
                restyle(n, R['chapter'], VS)


VS_SLIDES = {}
for name in KEEP:
    if name in OLD:
        s = copy.deepcopy(OLD[name])
        theme(s)
        VS_SLIDES[name] = s
root = lambda name: VS_SLIDES[name]['root']

# context cards (16, 17): her card — label on top, words at the bottom, 24 in
CTX_H = 359
for name in ['16', '17']:
    row = find(root(name), 'Context cards')
    for card in kids(row):
        card.update(h=CTX_H, r=CARD_R)
        t, b = kids(card, 'Title')[0], kids(card, 'Body')[0]
        restyle(t, R['card_label'], VS)
        t.update(x=PAD, y=PAD, w=389 - 2 * PAD, h=31)
        restyle(b, R['card_body'], VS)
        top = PAD + 31 + 16
        b.update(x=PAD, y=top, w=389 - 2 * PAD, h=CTX_H - top - PAD, va='B')
        if any('li' in VS.list[i] for _, _, i in b['sg']):
            b['ps'] = 16          # list items 16 apart (her ask, 2026-11-30)
    row.update(h=CTX_H, y=centre(CTX_H, EDGE))

# 20 · the original chatbot: her frame (on the dark page)
shot = conv(raw('146', 'Frame 2087324823'), '146', VS)
shot['k'] = 'FDD Copilot'
shot['y'] = centre(shot['h'], EDGE)
VS_SLIDES['20'] = slide('20', V['dark'], V['accent'], 'problem space', [shot, nav('problem space', V, True)])

# 19 · the quote: her colours and attribution
group = find(root('19'), 'Frame 2087324825')
photo, quote_box = kids(group)
quote, cite = kids(quote_box)
restyle(cite, R['cite'], VS)
cite.update(y=quote['h'] + 16, h=32)
quote_box['h'] = cite['y'] + cite['h']
group['h'] = quote_box['y'] + quote_box['h']
group['y'] = centre(group['h'], EDGE)

# icon cards (21 business goals, 46 design principles): 282 wide, 24 in, icon on top, words at the bottom
ICON_W, ICON_H = (1200 - 3 * GAP) // 4, PAD + 60 + GAP + 64 + PAD     # 282 × 196: icon, 24, two lines of 24 / 32
# her icons (round 2, aqua line art on transparent), at the size of the ones they replace
ICON = lambda name, w, h: {'f': [{'src': f'/deck/img/icon-{name}.png', 'mode': 'FILL'}], 'w': w, 'h': h}
GOAL_ICONS = [ICON('clock', 60, 57), ICON('chess', 52, 60), ICON('people', 60, 60), ICON('handshake', 60, 60)]
PRINCIPLE_ICONS = [ICON('checklist', 63, 60), ICON('people-2', 60, 60), ICON('disclosure', 60, 60), ICON('magnifier', 60, 60)]


def icon_cards(row, icons):
    for i, card in enumerate(kids(row)):
        icon = next(c for c in kids(card) if c['t'] != 'TEX')
        for k in ('filter', 'bm', 'o'):
            icon.pop(k, None)
        icon.update(icons[i])
        words = kids(card, 'Body')[0]
        card.update(x=i * (ICON_W + GAP), y=0, w=ICON_W, h=ICON_H, r=CARD_R, f=[{'c': V['dark']}])
        icon.update(x=PAD, y=PAD)
        restyle(words, R['words'], VS)
        words.update(x=PAD, y=ICON_H - PAD - 64, w=ICON_W - 2 * PAD, h=64, va='B')
    row.update(w=1200, h=ICON_H)


outer = find(root('21'), 'Frame 2087324826')
outer.update(y=centre(ICON_H), h=ICON_H)
inner = kids(outer)[0]
inner.update(h=ICON_H)
icon_cards(kids(inner)[0], GOAL_ICONS)
content = find(root('46'), 'Content')
content.update(y=centre(ICON_H), h=ICON_H, w=1200)
kids(content)[0].update(h=ICON_H)
icon_cards(find(content, 'Cards'), PRINCIPLE_ICONS)

# process (22 → 23). Her 2026-11-30 asks: 22, the five steps on ONE line each and the row across the whole
# width (each chip hugs its words; the spare width is shared out). 23, pivot and co-design come down INTO the
# row. Seven chips can't hold one-line words 24 apart (1440 px for 1200), so on 23 the words take two lines.
STEP_W1 = {'Project kickoff': 141, 'Usability study': 144, 'Synthesize evidence': 199, 'Design hypothesis': 178,
           'Test & hand off': 147, 'Pivot': 49, 'Co-design': 101}       # one line, SF Pro Medium 20, measured
CHIP_IN = {'Project kickoff': 70, 'Usability study': 94, 'Synthesize evidence': 107, 'Design hypothesis': 107,
           'Test & hand off': 82, 'Pivot': 50, 'Co-design': 102}           # widest of two lines, at 20 px
STEP_H1 = PAD + 28 + GAP + 32 + PAD     # 132: date, 24, one line
STEP_H2 = PAD + 28 + GAP + 64 + PAD     # 164: date, 24, two lines
DATES = {'Project kickoff': 'Sep', 'Usability study': 'Sep - Oct', 'Synthesize evidence': 'Nov', 'Pivot': 'Nov',
         'Co-design': 'Nov', 'Design hypothesis': 'Nov', 'Test & hand off': 'Dec'}


def chip(words, x, w, h, pair=False):
    date = text('Date', DATES[words], PAD, PAD, w - 2 * PAD, 28, VS.add(R['chip_date' if pair else 'step_date']))
    body = text('Body', words, PAD, PAD + 28 + GAP, w - 2 * PAD, h - 2 * PAD - 28 - GAP,
                VS.add(R['chip_words' if pair else 'step_words']))
    return box(words, x, 0, w, h, V['chip'] if pair else V['dark'], CARD_R, [date, body])


def full_row(names, inner, h, pairs=()):
    widths = [inner[n] + 2 * PAD for n in names]
    spare = (1200 - sum(widths) - GAP * (len(names) - 1)) / len(names)
    out, x = [], 0
    for n, w in zip(names, widths):
        w = round(w + spare, 2)
        out.append(chip(n, round(x, 2), w, h, n in pairs))
        x += w + GAP
    return out


STEPS = ['Project kickoff', 'Usability study', 'Synthesize evidence', 'Design hypothesis', 'Test & hand off']
find(root('22'), 'Frame 35').update(x=EDGE, y=centre(STEP_H1), w=1200, h=STEP_H1, c=full_row(STEPS, STEP_W1, STEP_H1))
SEVEN = STEPS[:3] + ['Pivot', 'Co-design'] + STEPS[3:]
find(root('23'), 'Frame 37').update(x=EDGE, y=centre(STEP_H2), w=1200, h=STEP_H2,
                                     c=full_row(SEVEN, CHIP_IN, STEP_H2, ('Pivot', 'Co-design')))
VS_SLIDES['23']['root']['c'] = [c for c in kids(root('23')) if c['t'] != 'NAV'] + [nav('pivot', V, False)]

# research methods (79–81): the tiles are cards now; the drawings turn light
for name in ['79', '80', '81']:
    for col in kids(root(name)):
        if col['k'].startswith('Method /'):
            for n in kids(kids(col, 'Tile')[0]['c'][0]):
                if n['k'] in ('image 46', 'image 47'):       # papers, laptop: her aqua drawings (round 2)
                    n['f'] = [{'src': '/deck/img/icon-papers.png' if n['k'] == 'image 46' else '/deck/img/icon-laptop.png', 'mode': 'FILL'}]

# tables (83, 41): dark card, 24 in
for name in ['83', '41']:
    table = find(root(name), 'Table')
    head, rule, rows = find(table, 'Header'), find(table, 'Rule'), find(table, 'Rows')
    for t in kids(head):
        restyle(t, R['table_head'], VS)
    head.update(x=PAD, y=PAD)
    rule.update(x=PAD, y=PAD + 31 + 20, w=table['w'] - 2 * PAD)
    rows.update(x=PAD, y=rule['y'] + 21, w=table['w'] - 2 * PAD)
    for r in kids(rows):
        for c in r['c']:
            for t in [c] if c['t'] == 'TEX' else [k for k in c.get('c') or [] if k['t'] == 'TEX']:
                bold = [VS.list[i]['w'] >= 600 for _, _, i in t['sg']]
                t['sg'] = [[a, b, VS.add(R['table_count' if w600 else 'table_row'])] for (a, b, _), w600 in zip(t['sg'], bold)]
    table['h'] = rows['y'] + rows['h'] + PAD
    table['r'] = CARD_R
    table['y'] = centre(table['h'], EDGE if name == '41' else HEAD_BOTTOM)
# participants: line drawings on white paper; `multiply` lets the page colour through the paper
# (the row carries the page colour itself, so the drawings have something to blend with in their layer)
people = find(root('83'), 'Participants')
people['f'] = [{'c': V['light']}]
for n in kids(people):
    n['bm'] = 'multiply'
# the walk-off (her round 2: keep it): on 83.1 … 83.8 one standing participant leaves each step;
# on 84 the four who stay cheer (her drawing) and move 40 px left
for i in range(1, 9):
    s = copy.deepcopy(VS_SLIDES['83'])
    s['name'] = s['root']['k'] = f'83.{i}'
    ppl = find(s['root'], 'Participants')
    ppl['c'] = [k for k in ppl['c'] if not (k['k'].startswith('Standing') and int(k['k'].split()[1]) <= i)]
    VS_SLIDES[s['name']] = s
s = copy.deepcopy(VS_SLIDES['83.8'])
s['name'] = s['root']['k'] = '84'
ppl = find(s['root'], 'Participants')
ppl['c'] = [k for k in ppl['c'] if k['k'].startswith('Sitting')]
# 2026-11-30: back to her black pixel drawing (the cheering one had white paper), and the table stays
cheer = find(OLD['84']['root'], 'Sitting 1')['f']
# the four sit centred on the page (her ask, 2026-11-30). They stay inside the row, whose page-colour
# fill is what `multiply` blends the white paper into: the first one sat 40 px outside it and showed white.
x0 = min(k['x'] for k in ppl['c'])
span = max(k['x'] + k['w'] for k in ppl['c']) - x0
for k in ppl['c']:
    k['f'] = copy.deepcopy(cheer)
    k['x'] = round(k['x'] - x0 + (ppl['w'] - span) / 2, 2)
VS_SLIDES['84'] = s

# the collage (42, 43) showed a picture of the old light table: it is the live dark table now,
# scaled and turned to sit where the picture sat
live = find(root('41'), 'Table')
for name in ['42', '43']:
    pic = find(root(name), 'Criteria table image')
    table = copy.deepcopy(live)
    table.update(x=pic['x'], y=pic['y'], rot=pic.get('rot', 0), sc=round(pic['w'] / live['w'], 4))
    root(name)['c'] = [table if c is pic else c for c in root(name)['c']]


def placed(n):
    # the box a scaled, turned layer covers (scale and turn about its top-left corner)
    return dict(n, w=n['w'] * n.get('sc', 1), h=n['h'] * n.get('sc', 1))


# 42: the table sits in the middle of the page; the logos keep their place on it
t42 = find(root('42'), 'Table')
logos42 = [c for c in kids(root('42')) if c['k'].startswith('Logo')]
x0, y0, x1, y1 = bbox([placed(t42)])
dx, dy = 640 - (x0 + x1) / 2, 404 - (y0 + y1) / 2
shift([t42, *logos42], dx, dy)
# 43: the same table and logos, and the AI UX Playground card lands in the middle, on top
keep43 = {c['k']: c for c in kids(root('43'))}
for c in [t42, *logos42]:
    keep43[c['k']].update(x=c['x'], y=c['y'])
card = keep43['AI UX Playground']
x0, y0, x1, y1 = bbox([card])
shift([card], 640 - (x0 + x1) / 2, 404 - (y0 + y1) / 2)

# co-design (47): 3 × 2 step cards, 24 in and 24 apart
steps = find(root('47'), 'Steps')
COL = (1200 - 2 * GAP) // 3
CO_H = PAD + 28 + GAP + 64 + PAD      # 164: date, 24, two lines of 24 / 32
for i, card in enumerate(kids(steps)):
    card.update(x=(i % 3) * (COL + GAP), y=(i // 3) * (CO_H + GAP), w=COL, h=CO_H, r=CARD_R)
    date, words = kids(card, 'Date')[0], kids(card, 'Body')[0]
    restyle(date, R['step_date'], VS)
    date.update(x=PAD, y=PAD, w=COL - 2 * PAD, h=28)
    restyle(words, R['words'], VS)
    words.update(x=PAD, y=PAD + 28 + GAP, w=COL - 2 * PAD, h=64, va='T')
block = 2 * CO_H + GAP
find(root('47'), 'Content').update(y=centre(block), h=block)
steps.update(y=0, h=block)

# where AI belongs (61): heading row above a dark table, 24 in
frame = find(root('61'), 'Frame 2087324839')
head, table = find(frame, 'Header'), find(frame, 'Table')
rows = find(table, 'Rows')
PITCH = (1200 - 2 * PAD - 3 * GAP) / 4 + GAP     # 294
for i, t in enumerate(kids(head)):
    restyle(t, R['table_head_out'], VS)
    t.update(x=round(i * PITCH, 2), w=round(PITCH - GAP, 2))
head.update(x=PAD, w=1200 - 2 * PAD)
rows.update(x=PAD, y=PAD, w=1200 - 2 * PAD)
for r in kids(rows):
    for i, t in enumerate(kids(r)):
        restyle(t, R['table_row'], VS)
        t.update(x=round(i * PITCH, 2), w=round(PITCH - GAP, 2))
table.update(h=rows['h'] + 2 * PAD, r=CARD_R)
find(frame, 'Content')['h'] = table['h']
frame['h'] = find(frame, 'Content')['y'] + table['h']
frame['y'] = centre(frame['h'])

# trade-offs (62), her frame: three columns, the trade-off on top and what we chose under it
cards = find(root('62'), 'Cards')
TCOL = (1200 - 2 * GAP) // 3
for i, col in enumerate(kids(cards)):
    t, b_ = kids(col, 'Title')[0], kids(col, 'Body')[0]
    if t['tx'] == 'Full scope vs. one critical workflow':
        t['tx'] = 'Full scope vs. one workflow'          # her wording in the new frame
        t['sg'] = [[0, len(t['tx']), t['sg'][0][2]]]
    b_['tx'] = b_['tx'].replace('\n', ' ')
    restyle(t, dict(R['cite'], w=510), VS)
    restyle(b_, dict(R['cite'], c=V['ink50']), VS)
    # /impeccable polish (2026-11-30): a hairline over each column ties the three into one set; the
    # trade-off and what it cost read as one group (8 apart), 24 under the rule
    t.update(x=0, y=1 + GAP, w=TCOL, h=32, va='T')
    b_.update(x=0, y=t['y'] + 32 + 8, w=TCOL, h=96, va='T')
    col['c'] = [box('Rule', 0, 0, TCOL, 1, rgba(V['ink'], 0.2)), t, b_]
    col.pop('clip', None)
    col.update(x=i * (TCOL + GAP), y=0, w=TCOL, h=b_['y'] + 96)
TO_H = 1 + GAP + 32 + 8 + 96
cards.update(y=0, h=TO_H)
find(root('62'), 'Content').update(h=TO_H, y=centre(TO_H))

# concept / design iterations (50, 51): her round 2 — the screens sit on the page (no tray),
# caption 16 under each, SF Pro 24 in ink
HALF = (1200 - GAP) // 2
for name, cap_lines in [('50', 1), ('51', 2)]:
    content = find(root(name), 'Content')
    screens = find(content, 'Screens')
    for i, col in enumerate(kids(screens)):
        screen, cap = kids(col, 'Screen')[0], kids(col, 'Caption')[0]
        shot_h = round(screen['h'] * HALF / screen['w'])
        screen.update(x=0, y=0, w=HALF, h=shot_h)
        for img in kids(screen):
            img.update(x=0, y=0, w=HALF, h=shot_h)
        restyle(cap, R['lead'], VS)
        cap.update(x=0, y=shot_h + 16, w=HALF, h=cap_lines * 32, va='T')
        col.pop('f', None)
        col.pop('r', None)
        col.update(x=i * (HALF + GAP), w=HALF, h=cap['y'] + cap['h'])
    h = max(c['h'] for c in kids(screens))
    for col in kids(screens):
        col['h'] = h
    screens['h'] = h
    content.update(h=h, y=centre(h))

# 63 (2026-11-30): no dark tray behind the screen any more, as on 50 / 51
c63 = find(root('63'), 'Content')
tray = find(c63, 'Screen')
shot63 = kids(tray)[0]
tray.pop('f', None)
shot63.update(x=round((1200 - shot63['w']) / 2, 2), y=0)
tray.update(h=shot63['h'])
c63['h'] = shot63['h']
# single screens in a dark tray (hidden 54–59)
for name in ['63', '54', '55', '56', '57', '58', '59']:
    content = find(root(name), 'Content')
    content['y'] = centre(content['h'])

# user goals → user pains (her 163, 164): the heading that is not lit sits at 24 %; cards 24 apart
# 2026-11-30: pains use the goals' card size (her ask), words 24 / 32 up to three lines under the icon
# her words (dictated 2026-11-30; she confirmed the goals one opens "They wanted", the pains one "Technicians struggle")
USER_GOALS_LEAD = ('They wanted a quick way to find the root cause, decide what action to take, do it with '
                   'confidence, and clearly hand off what’s done and what’s still pending.')
USER_PAINS_LEAD = ('Technicians struggle to quickly interpret complex data, decide the right next action in '
                   'large facilities, and hand off or reuse past fixes effectively.')
GOALS_W =conv(next(c for c in RAW['163']['c'] if c['n'] == 'Frame 35'), '163', VS)['w']
for name, frame_ in [('163', '163'), ('164', '164')]:
    fr = RAW[frame_]
    group = conv(next(c for c in fr['c'] if c['n'] == 'Frame 35'), frame_, VS)
    group['k'] = 'Goals' if name == '163' else 'Pains'
    cards_ = [c for c in group['c']]
    cols = 2
    cw = (GOALS_W - GAP) / 2
    ch = PAD + 60 + GAP + 96 + PAD      # 228
    for i, c in enumerate(cards_):
        c['k'] = f"{group['k']} {i + 1}"
        c.update(x=round((i % cols) * (cw + GAP), 2), y=(i // cols) * (ch + GAP), w=round(cw, 2), h=ch, r=CARD_R)
        for k in c['c']:
            if k['t'] == 'TEX':
                restyle(k, R['words'], VS)
                k.update(x=PAD, y=ch - PAD - 96, w=round(cw - 2 * PAD, 2), h=96, va='B')
            else:
                # her icons (round 2); named per slide, so the icon swaps with its card
                # instead of flying to the other slide's card
                k.update(GOAL_ICONS[i])
                k.update(x=PAD, y=PAD, k=f"{c['k']} icon")
    gw = round(2 * cw + GAP, 2)
    gh = 2 * ch + GAP
    # the cards sit loose on the page (not in one group), so going goals → pains they swap
    # (crossfade) instead of one group morphing into the other
    shift(cards_, 1240 - gw, centre(gh, EDGE))
    # 2026-11-30 (her ask): a lead under each heading, 16 below it; 48 between the goals and pains blocks;
    # the block not lit (heading AND lead) sits at 24 %. The column stops 48 short of the cards.
    col_w = round(1240 - gw - 48 - EDGE, 2)
    y = EDGE
    left = []
    for key, head, lead, n_lines in [('User Goals', 'User goals', USER_GOALS_LEAD, 4),
                                     ('User Pains', 'User pains', USER_PAINS_LEAD, 4)]:
        h_ = text(key, head, EDGE, y, col_w, 60, VS.add(R['heading']))
        l_ = text(f'{key} lead', lead, EDGE, y + 60 + 16, col_w, 32 * n_lines, VS.add(R['lead']))
        lit = (key == 'User Goals') == (name == '163')
        if not lit:
            h_['o'] = l_['o'] = 0.24
        left += [h_, l_]
        y = l_['y'] + l_['h'] + 48
    VS_SLIDES[name] = slide(name, V['light'], V['ink'], 'design', [*left, *cards_, nav('design', V, False)])

# ── copy (her round 2: clarify, fix spelling and stray words; nothing she claims changes) ──
def fix_copy(slides_, fixes, ST):
    used = set()

    def one(n, chain):
        if n['t'] != 'TEX' or n['tx'] not in fixes:
            return
        new = fixes[n['tx']]
        used.add(n['tx'])
        if len(n['sg']) == 1:
            n['sg'] = [[0, len(new), n['sg'][0][2]]]
        else:
            assert len(new) == len(n['tx']), n['tx']
        n['tx'] = new
    for s_ in slides_:
        walk(s_['root'], one)
    missing = set(fixes) - used
    assert not missing, missing


V_COPY = {
    'Verdigris is an AI-native IoT company that helps operation technicians prevent electricity outages in buildings & data centres. ':
        'Verdigris is an AI-native IoT company that helps operation technicians prevent electricity outages in buildings & data centres.',
    'Verdigris is an AI-native IoT company that helps operation technicians prevent outages. ':
        'Verdigris is an AI-native IoT company that helps operation technicians prevent electricity outages in buildings & data centres.',
    'Data centre technicians\nOperation Technicians\nBuilding Energy Managers':
        'Data centre technicians\nOperation technicians\nBuilding energy managers',
    'Usability study for a graduate school project → designing + building new AI assistant that the company adopted!':
        'Usability study for a graduate school project → designing + building a new AI assistant that the company adopted!',
    "“Technicians don't want to know how to analyze the charts.\nThey just want the building to run efficiently.”":
        "“Technicians don’t want to know how to analyze the charts.\nThey just want the building to run efficiently.”",
    'Review with Verdigris team to identify direction': 'Review with the Verdigris team to identify a direction',
    'Iterate iterate iterate': 'Iterate, iterate, iterate',
    'Our task was to reduce and make the immense amount of information usable, intuitively.':
        'Our task was to reduce the immense amount of information and make it intuitive to use.',
    'Quickly identify root cause of an issue': 'Quickly identify the root cause',
    'Figure out course of action ': 'Figure out a course of action',
    'Perform action expecting success': 'Perform an action, expecting success',
    'Deciphering what data means is cumbersome': 'Hard to read and decipher what the data means',
    'in a large building or data centre, identifying the right course of action is not eeasy':
        'Hard to pick the right action in a large building',
    'MS Human Centered Design + Engineering ': 'MS Human Centered Design + Engineering',
    'Capstone \nProject': 'Capstone\nProject',
    # 79–81 build one on another: the same words on every step
    'Research papers on cognitive load in chatbot responses & AI design playbooks.':
        'Research papers on cognitive load in chatbot responses and AI design playbooks.',
    # her wording, dictated
    'Figuring out if same issues have been resovled before, foing through files, handoff is tricky':
        'Hard to find past fixes, and handoff is tricky',
    # 21 · business goals: two lines each (her ask, 2026-11-30)
    'Market differentiation': 'Market\ndifferentiation',
    'Build trust in AI': 'Build trust\nin AI',
}

# 66, 67 lists: body 24 / 32 (her ask, 2026-11-30), 16 between items
for name in ['66', '67']:
    lst = find(root(name), 'List')
    for i, t in enumerate(kids(lst)):
        restyle(t, R['cite'], VS)
        t.update(y=i * 48, h=32)
    lst['h'] = len(kids(lst)) * 48 - 16
    find(root(name), 'Content').update(h=lst['h'], y=centre(lst['h']))

# DS · Design system (her ask, 2026-11-30): the prototype's own parts, live, in a hairline grid — three
# cells over two, no outer frame (her sketch); each part centred in its cell, 24 in from every edge
GRID_H = 600
gy = centre(GRID_H)
ROW = GRID_H // 2
rule = lambda k, x, y, w, h: box(k, x, y, w, h, rgba(V['ink'], 0.2))
part = lambda name, x, y, w: {'k': f'Part / {name}', 't': 'DS', 'ds': name, 'x': x + PAD, 'y': y + PAD, 'w': w - 2 * PAD, 'h': ROW - 2 * PAD}
VS_SLIDES['DS'] = slide('DS', V['light'], V['ink'], 'design', [
    text('Label', 'Design system', EDGE, EDGE, 1200, 60, VS.add(R['heading'])),
    rule('Rule / middle', EDGE, gy + ROW, 1200, 1),
    rule('Rule / top 1', EDGE + 400, gy, 1, ROW), rule('Rule / top 2', EDGE + 800, gy, 1, ROW),
    rule('Rule / bottom', EDGE + 600, gy + ROW, 1, ROW),
    part('thinking', EDGE, gy, 400), part('investigate', EDGE + 400, gy, 400), part('cause', EDGE + 800, gy, 400),
    part('composer', EDGE, gy + ROW, 600), part('simulate', EDGE + 600, gy + ROW, 600),
    nav('design', V, False)])

# prototype (48): a divider whose title opens the live prototype
# results (64): the stat cards are dark (padding in theme.css); words 24 / 32 like every card (2026-11-30)
for c in kids(find(root('64'), 'Result cards')):
    for t in kids(c, 'Body'):
        t['sg'] = [[a, b, VS.add(dict(VS.list[i], sz=24, lh=32))] for a, b, i in t['sg']]
# 85, 44 statements, 39 notes, 62, 66, 67 lists: recoloured by theme()

ORDER = ['1', '2', '4', '13', '14', '7', '15'] + KEEP
ORDER.insert(ORDER.index('48') + 1, 'DS')       # after Prototype (show #41)
built = {'1': s1, '2': s2, '4': s4, '13': s13, '14': s14, '7': s7, '15': s15, **VS_SLIDES}
# every nav: ink on the pale pages, the accent on the dark ones (theme() sets it; this keeps it true for rebuilt slides)
for s in built.values():
    for n in s['root']['c']:
        if n['t'] == 'NAV':
            n['color'] = V['accent'] if s['bg'] == V['dark'] else V['ink']
# 41 · the criteria table opens the pivot now (the divider before it is gone)
for name in ['41', '42', '43', '44', '23']:
    for n in built[name]['root']['c']:
        if n['t'] == 'NAV':
            n['active'] = 'pivot'
    built[name]['section'] = 'pivot'
for name in ['163', '164']:
    built[name]['section'] = 'design'

fix_copy(built.values(), V_COPY, VS)


def lh32(ST):
    for st in ST.list:
        if st.get('sz') == 24:
            st['lh'] = 32


lh32(VS)
deck = {'styles': VS.list, 'slides': [built[n] for n in ORDER]}
json.dump(deck, open(f'{ROOT}/src/deck/frames.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print('frames.json', len(deck['slides']), 'slides', len(VS.list), 'styles')


# ════════════════════════════════════════════════════════════════════════
#  Elastic Path — "Improved product creation workflow" (elastic-path.json)
# ════════════════════════════════════════════════════════════════════════
ES = Styles()
E = roles(EP)
SLOT = lambda w: math.ceil(w) + 19
NAV_W = [('context', 70.6), ('problem(s)', 103.3), ('research', 82), ('roadmap', 83.1), ('users', 51.5),
         ('design', 63), ('outcomes', 92.9), ('learnings', 86.3)]
ITEMS, x = [], 0
for label, w in NAV_W:
    ITEMS.append([label, x, SLOT(w)])
    x += SLOT(w) + 30
SECTIONS = {
    '167': 'context', '168': 'context', '169': 'problem(s)', '169.5': 'problem(s)', '170': 'problem(s)', '171': 'problem(s)',
    '177': 'research', '172': 'research', '173': 'research', '174': 'research', '178': 'roadmap', '175': 'roadmap',
    '179': 'users', '180': 'users', '181': 'users', '182': 'design', '183': 'design', '184': 'design', '185': 'design',
    '186': 'design', '187': 'design', '188': 'design', '189': 'outcomes', '190': 'outcomes', '192': 'learnings',
    '191': 'learnings'}
EP_ORDER = ['165', '166', '167', '168', '169', '169.5', '170', '171', '177', '172', '173', '174', '178', '175', '179', '180',
            '181', '182', '183', '184', '185', '186', '187', '188', '189', '190', '192', '191', '193']
EP_DIVIDERS = {'167': 'Context', '169': 'The\nproblem(s)', '177': 'Research', '178': 'Roadmap\nalignment',
               '179': 'Users', '182': 'Design', '188': 'Prototype', '193': 'Thank you\nfor listening!'}
PROTOTYPE = 'https://elasticpath.vercel.app'
slides = {}


def ep_slide(name, kids_, dark=False):
    sec = SECTIONS.get(name)
    k = list(kids_)
    if sec:
        k.append(nav(sec, EP, dark, ITEMS))
    return slide(name, EP['dark'] if dark else EP['light'], EP['accent'] if dark else EP['ink'],
                 f"ep {sec or ('thanks' if name == '193' else 'title')}", k)


def heading(tx, w=1200, n_lines=1):
    return text('Label', tx, EDGE, EDGE, w, 60 * n_lines, ES.add(E['heading']))


def ep(frame, *path):
    return conv(raw(frame, *path), frame, ES)


def card(k, x, y, w, h, label=None, body=None, body_lines=3):
    """A dark card, 24 in: an optional label on top, the words at the bottom."""
    c = box(k, x, y, w, h, EP['dark'], CARD_R, [])
    if label:
        c['c'].append(text('Title', label, PAD, PAD, w - 2 * PAD, 31, ES.add(E['card_label'])))
    if body:
        top = PAD + (31 + 16 if label else 0)
        c['c'].append(text('Body', body, PAD, top, w - 2 * PAD, h - top - PAD, ES.add(E['card_body']), va='B'))
    return c


# title pages (165 → 166)
slides['165'], slides['166'] = title_pages(
    EP, ES, E, ('165', '166'), 'Improved product creation workflow',
    'Redesigning a core merchandising flow for speed, reliability and growth.', 'Elastic Path',
    '/deck/asset/18-19195.png', [('Role', 'End-to-end UX Researcher and Designer'), ('Team', 'PM, Developers, Tech Lead'),
                                 ('Platform', 'B2B Commerce SaaS'), ('Timeline', '3 months')], 'ep title', (EDGE, SUB_Y, 467, 64))
for s in (slides['165'], slides['166']):
    s['section'] = 'ep title'

# dividers
for name, tx in EP_DIVIDERS.items():
    st = dict(E['chapter'])
    if name == '188':
        st.update(u=1, href=PROTOTYPE)
    t = text('Chapter title', tx, EDGE, EDGE, 1200, math.ceil(tx.count('\n') + 1) * 78.48, ES.add(st))
    t['h'] = round(t['h'], 2)
    slides[name] = ep_slide(name, [t], dark=True)

# 168 · company: the Elastic Path image on the left, the company and its customers on the right
fr = raw('168', 'Frame 2087324872')
left = conv(next(c for c in fr['c'] if c['n'] == 'Frame 2087324854'), '168', ES)
left.update(k='Brand', r=CARD_R)
tile = next(c for c in fr['c'] if c['n'] == 'Tile')
words = next(c for c in tile['c'] if c['n'] == 'Frame 2087324862')
lab, body = [conv(c, '168', ES) for c in words['c']]
restyle(lab, E['label'], ES)
restyle(body, E['lead'], ES)
lab.update(x=640 + PAD, y=PAD, w=552, h=31)
body.update(x=640 + PAD, y=PAD + 31 + 16, w=552, h=96)
logos = conv(next(c for c in tile['c'] if c['n'] == 'Frame 2087324861'), '168', ES)
logos.update(k='Customers', x=640 + PAD, y=672 - 111)
block = [left, lab, body, logos]
shift(block, 0, centre(672, EDGE) - 0)
left['x'] = EDGE
slides['168'] = ep_slide('168', block)

# 169.5 · Legacy UI (her frame 18:25208, added 2026-11-30): the old create-product page, her four notes on it
LEG_H = 572
ly = centre(LEG_H)
NOTE = ES.add(dict(f='sf', sz=16, w=400, lh=24, c=EP['accent']))
legacy = [heading('Legacy UI'), {'k': 'Legacy screen', 't': 'IMG', 'x': 212, 'y': ly, 'w': 855, 'h': LEG_H,
                                 'src': '/deck/asset/18-25237.png'}]
# (words, her tile's centre x, its top in her frame, words width at 16 px measured); her image top is 136
for words_, cx, fy, tw in [('fragmented navbar', 912, 221, 144), ('low-friction status toggle', 948, 352, 190),
                           ('hidden bundle workflow button', 647.5, 357, 234), ('page level save', 819.5, 633, 116)]:
    w = tw + 32
    legacy.append(box(f'Note / {words_}', round(cx - w / 2, 2), round(ly + fy - 136 - 2, 2), w, 40, EP['dark'], 4,
                      [text('Body', words_, 16, 8, tw, 24, NOTE)]))
slides['169.5'] = ep_slide('169.5', legacy)

# 170 → 171 · "Live" on the platform, missing on the storefront
for name in ['170', '171']:
    fr = RAW[name]
    nodes = [conv(c, name, ES) for c in fr['c'] if not c.get('nav')]
    nodes = [n for n in nodes if n]

    def tidy(n, chain):
        if n['t'] != 'TEX':
            return
        st = ES.list[n['sg'][0][2]]
        if n['k'] == 'Title':
            restyle(n, E['card_label'], ES)
        elif n['k'] == 'Product marked as live on the platform':
            restyle(n, dict(E['card_body'], c=st['c']), ES)
            n['h'] = 64
        elif n['tx'] == '→':
            restyle(n, dict(E['arrow'], c=st['c'], sz=60, lh=60), ES)
    for n in nodes:
        walk(n, tidy)
    for n in nodes:
        if n['k'] == 'image 258':
            n['k'] = 'Purse'
        if n['k'] == 'Frame 2087324867':
            n['k'] = 'Storefront'
        if n['k'] == 'Frame 2087324865':
            n['k'] = 'Platform'
    slides[name] = ep_slide(name, nodes, dark=True)
# both centred on the same line so the storefront card only slides sideways
plat = slides['170']['root']['c']
x0, y0, x1, y1 = bbox([n for n in plat if n['t'] != 'NAV'])
dy = centre(y1 - y0, EDGE) - y0
dx = 640 - (x0 + x1) / 2
shift([n for n in plat if n['t'] != 'NAV'], dx, dy)
store = next(n for n in slides['171']['root']['c'] if n['k'] == 'Storefront')
purse = next(n for n in slides['171']['root']['c'] if n['k'] == 'Purse')
store_170 = next(n for n in plat if n['k'] == 'Storefront')
store['y'] = store_170['y']
purse['y'] = round(store['y'] - 20, 2)

# 172 → 173 · research: the rings stay, the sources around them change
for name in ['172', '173']:
    fr = RAW[name]
    nodes = [n for n in (conv(c, name, ES) for c in fr['c'] if not c.get('nav')) if n]
    for n in nodes:
        if n['k'] == 'Group 33071':
            n['k'] = 'Rings'
            for k in n['c']:
                if k['t'] == 'TEX':
                    restyle(k, E['diagram'], ES)
                    k.update(ha='C', va='C')
                if k['k'] in ('Ellipse 39', 'Ellipse 42'):
                    k['k'] = 'Core'
        elif n['t'] == 'FRA':
            n['k'] = 'Source / ' + n['c'][0]['tx']
            t = n['c'][0]
            restyle(t, E['pill'], ES)
            t.update(x=0, y=0, w=n['w'], h=n['h'], ha='C', va='C')
    rings = next(n for n in nodes if n['k'] == 'Rings')
    if name == '173':
        # 2026-11-30 (her ask): the core takes the light fill of this slide's pills
        pill = next(n for n in nodes if n['k'].startswith('Source / '))
        next(k for k in rings['c'] if k['k'] == 'Core')['f'] = copy.deepcopy(pill['f'])
    dx = 297.5 - rings['x']
    shift(nodes, dx, 0)
    shift(nodes, 0, centre(592, EDGE) - 68)
    slides[name] = ep_slide(name, nodes, dark=True)

# cards slides (174, 181): heading + three dark cards
for name, title_, n_lines in [('174', 'The cost of the legacy experience', 1), ('181', 'Two ways of working, but the same frustrations', 1)]:
    fr = RAW[name]
    row = next(c for c in fr['c'] if c['n'] == 'Cards')
    tiles = []
    for c in row['c']:
        t = c if c['n'] == 'Tile' else c['c'][0]
        tiles.append((t['c'][0]['tx'], t['c'][1]['tx']))
    W = (1200 - 2 * GAP) // 3
    H = 319
    y = centre(H)
    slides[name] = ep_slide(name, [heading(title_, n_lines=n_lines)] +
                            [card(f'Card / {a}', EDGE + i * (W + GAP), y, W, H, a, b) for i, (a, b) in enumerate(tiles)])

# 175 · the challenge: evidence → pushback → alignment → approval
fr = raw('175', 'Frame 2087324873')
flow = conv(fr, '175', ES)
flow['k'] = 'Flow'
for n in flow['c']:
    if n['t'] == 'TEX':                       # the arrows
        restyle(n, E['arrow'], ES)
        n.update(h=34, y=round(n['y'] - 8, 2))
    elif n.get('f'):                          # roadmap approval: a dark card, 24 in on every side
        t = n['c'][0]
        restyle(t, E['card_body'], ES)
        w = 210 + 2 * PAD                     # 'Roadmap approval' at 24 px, measured; right edge stays at the column
        t.update(x=PAD, y=PAD, w=210, h=32, ha='C')
        n.update(x=round(n['x'] + n['w'] - w, 2), w=w, h=32 + 2 * PAD, y=round(107.5 - (32 + 2 * PAD) / 2, 2), r=CARD_R)
    else:                                      # a step: drawing + label
        for k in n['c']:
            if k['t'] == 'TEX':
                restyle(k, E['label'], ES)
                k['h'] = 62
arrows = [n for n in flow['c'] if n['t'] == 'TEX']
tiles_ = [n for n in flow['c'] if n['t'] != 'TEX']
arrows[-1]['x'] = round((tiles_[-2]['x'] + tiles_[-2]['w'] + tiles_[-1]['x']) / 2 - arrows[-1]['w'] / 2, 2)
head175 = heading('Challenge: not just designing it, but getting it prioritized for the roadmap', 1014, 2)
flow['y'] = centre(flow['h'], EDGE + 120)
slides['175'] = ep_slide('175', [head175, flow])

# 180 · two ways of working: one person, every job / a team, one job each
fr = raw('180', 'Frame 2087324874')
ways = conv(fr, '180', ES)
ways['k'] = 'Ways'


def chips(n, chain):
    if n['k'] == 'Tile':
        n['r'] = 4
        t = n['c'][0]
        restyle(t, E['chip_ui'], ES)
        t.update(x=0, y=1, w=n['w'], h=28, ha='C', va='C', ar='N')
walk(ways, chips)
head180 = heading('Two ways of working: enterprise vs. small businesses', 1014, 2)
ways['y'] = centre(ways['h'], EDGE + 120)
slides['180'] = ep_slide('180', [head180, ways])

# 183 · how might we
hmw = text('Statement', 'How might we help merchandisers get products to market faster with confidence?', EDGE, 0, 1000, 104,
           ES.add(E['quote']))
hmw['y'] = centre(104, EDGE)
slides['183'] = ep_slide('183', [hmw])

# 184 · design principles: three dark cards, words only
fr = raw('184', 'Cards')
words_ = [(c if c['n'] == 'Tile' else c['c'][0])['c'][0]['tx'] for c in fr['c']]
W = (1200 - 2 * GAP) // 3
H = 2 * PAD + 64
slides['184'] = ep_slide('184', [heading('Design principles')] +
                         [card(f'Principle {i + 1}', EDGE + i * (W + GAP), centre(H), W, H, None, w)
                          for i, w in enumerate(words_)])

# 185–187 · a heading, a lead-in line, the screen
for name in ['185', '186', '187']:
    fr = RAW[name]
    title_ = next(c for c in fr['c'] if c['n'] == 'Label')['tx']
    lead = next(c for c in fr['c'] if c['n'] == 'Body')['tx']
    imgs = [c for c in fr['c'] if c['t'] == 'REC']
    shot_raw = imgs[-1]                       # the one on top
    shot = conv(shot_raw, name, ES)
    shot['k'] = 'Screen'
    top = EDGE + 60 + 16 + 32
    shot.update(x=round(640 - shot['w'] / 2, 2), y=centre(shot['h'], top + 48 - 48))
    slides[name] = ep_slide(name, [heading(title_), text('Lead', lead, EDGE, EDGE + 60 + 16, 1200, 32, ES.add(E['lead'])), shot])

# 189 → 190 · outcomes
fr = RAW['189']
pics = conv(next(c for c in fr['c'] if c['n'] == 'Frame 2087324875'), '189', ES)
pics['k'] = 'Results'
lead = next(c for c in fr['c'] if c['n'] == 'Body')['tx']
top = EDGE + 60 + 16 + 32
pics.update(x=round(640 - pics['w'] / 2, 2), y=centre(pics['h'], top))
slides['189'] = ep_slide('189', [heading('Outcomes and impact'),
                                 text('Lead', lead, EDGE, EDGE + 60 + 16, 1200, 32, ES.add(E['lead'])), pics])
stmt = text('Statement', 'This redesign became the foundation for the rest of the platform.', EDGE, 0, 1000, 32, ES.add(E['cite']))
stmt['y'] = centre(32)
slides['190'] = ep_slide('190', [heading('Outcomes and impact'), stmt])

# 192 · the biggest learning; 191 · what I would have done next
fr = RAW['192']
para = conv(raw('192', 'Frame 2087324876')['c'][0], '192', ES)
para['k'] = 'Body'
para['sg'] = [[a, b, ES.add(dict(E['lead'], w=ES.list[i]['w'] if ES.list[i]['w'] >= 600 else 400))] for a, b, i in para['sg']]
para.update(x=EDGE, w=794, h=150)
para['y'] = centre(150, EDGE + 120)
slides['192'] = ep_slide('192', [heading('Design systems are strongest when they make complex workflows easier to trust.', 1014, 2), para])
nxt = text('Statement', 'Make the system feel truly flexible.\nThat would have required considerable engineering support.',
           EDGE, 0, 1000, 64, ES.add(E['cite']))
nxt['y'] = centre(64)
slides['191'] = ep_slide('191', [heading('What I would have done next'), nxt])

EP_COPY = {
    'Posthog Recordings': 'PostHog Recordings', 'Comp Analysis': 'Competitor Analysis',
    'For Existing Customers': 'For existing customers',
    'Inefficient workflows were a quality of life and trust issue.': 'Inefficient workflows were a quality-of-life and trust issue.',
    'Research and \nevidence': 'Research and\nevidence', 'Engineering \npushback': 'Engineering\npushback',
    'CXO \nAlignment': 'CXO\nalignment', 'Roadmap approval.': 'Roadmap approval',
    'In addition to 57% lower support tickets,': 'In addition to 57% fewer support tickets:',
    'Customer Storefront': 'Customer storefront',
    'Build trust into the process.': 'Build trust into\nthe process.',
    'Creating products was unnecessarily time consuming.': 'Creating products was unnecessarily time-consuming.',
}
fix_copy(slides.values(), EP_COPY, ES)
lh32(ES)
# the renamed pills hug their new words (measured at 20 px, 14 in)
for name, word, w in [('172', 'PostHog Recordings', 193), ('172', 'Competitor Analysis', 190)]:
    pill = next(n for n in slides[name]['root']['c'] if n['k'] == 'Source / ' + {'PostHog Recordings': 'Posthog Recordings', 'Competitor Analysis': 'Comp Analysis'}[word])
    pill.update(k='Source / ' + word, w=w + 28)
    pill['c'][0]['w'] = w + 28
# 187 repeated 185's line; her case study's own line for this slide
lead187 = next(n for n in slides['187']['root']['c'] if n['k'] == 'Lead')
lead187.update(tx='Making product status impossible to miss.', sg=[[0, len('Making product status impossible to miss.'), lead187['sg'][0][2]]])

study = {
    'styles': ES.list,
    'slides': [slides[n] for n in EP_ORDER],
    'before': None,
    'dividers': [n for n in EP_DIVIDERS],
    'sections': {'ep title': 'Elastic Path', 'ep context': 'EP · Context', 'ep problem(s)': 'EP · Problem(s)',
                 'ep research': 'EP · Research', 'ep roadmap': 'EP · Roadmap', 'ep users': 'EP · Users',
                 'ep design': 'EP · Design', 'ep outcomes': 'EP · Outcomes', 'ep learnings': 'EP · Learnings',
                 'ep thanks': 'EP · Thank you'},
}
json.dump(study, open(f'{ROOT}/src/deck/elastic-path.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print('elastic-path.json', len(study['slides']), 'slides', len(ES.list), 'styles')
