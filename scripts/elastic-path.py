"""
SUPERSEDED (2026-11-29): scripts/deck-v2.py now writes src/deck/elastic-path.json. Running this would
overwrite her theme-v2 deck; kept for the record of how the earlier version was built.

The second case study, Elastic Path: "Making product status impossible to miss".

Usage: python3 scripts/elastic-path.py   (writes src/deck/elastic-path.json)

The slides live in their own file, not in frames.json, with their own text
styles. src/deck/cases.ts merges them into the deck just before "Thank you"
(Figma 68), so the Verdigris slides are never touched.

Every slide follows DESIGN_SYSTEM.md → "Slide rules": 40 px edges, title at the
top, nav at the bottom, content centred between them, the same cards, tables
and type roles as the Verdigris case study.

Images are placeholders (layer type "PH", a dashed tile saying what goes
there). To drop an image in, give that layer t "REC" and
f [{"src": "/deck/img/<file>.png", "mode": "FILL"}], keeping x / y / w / h.
"""
import json, os

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'deck', 'elastic-path.json')

INK = '#1b1b1b'
INK50 = 'rgba(27,27,27,0.502)'
CARD_FILL = 'rgba(211,238,245,0.502)'
WHITE = '#ffffff'
DIVIDER_BG = '#e1eef1'

# ── type roles (DESIGN_SYSTEM.md → Type) ────────────────────────────────
TITLE_PAGE = dict(f='b', sz=72, w=500, opsz=14, lh=78.48, ls='-0.01em', c=INK)
CHAPTER = dict(f='b', sz=72, w=600, opsz=14, lh=78.48, ls='-0.02em', c=INK)
QUOTE = dict(f='b', sz=40, w=500, opsz=14, lh=52, ls='-0.02em', c=INK)
HEADING = dict(f='b', sz=48, w=500, opsz=14, lh=60, c=INK)
CARD_TITLE = dict(f='b', sz=32, w=500, opsz=14, lh=32, c=INK)
BODY = dict(f='sf', sz=20, w=400, lh=28, c=INK)
WORDS = dict(f='sf', sz=24, w=400, lh=30, c=INK)   # cards with no title, screen captions
LEAD = WORDS                                        # a lead-in sentence above cards or a screen
META = dict(f='sf', sz=20, w=400, lh=28, c=INK50)
ROLE_LABEL = dict(f='sf', sz=24, w=400, lh=32, c=INK50)
ROLE_VALUE = dict(f='sf', sz=24, w=400, lh=32, c=INK)
TABLE_HEAD = dict(f='b', sz=24, w=500, opsz=14, lh=31, c=INK)
TABLE_ROW = dict(f='sf', sz=16, w=400, lh=24, c=INK)
STAT = dict(f='sf', sz=24, w=500, lh=30, c=INK)

EDGE, W, GRID, PAD = 40, 1200, 24, 20
LEAD_W = 794
COL3 = (W - 2 * GRID) // 3        # 384
COL2 = (W - GRID) // 2            # 588
COL4 = (W - 3 * GRID) // 4        # 282

# The section nav for this case study: same component, same 16 px type and
# the same slot rule as Verdigris (slot = 20 px label + 18, 30 apart).
NAV_ITEMS = [['context', 0, 91], ['research', 121, 101], ['design', 252, 82],
             ['outcomes', 364, 112], ['reflection', 506, 108]]

styles = []


def style_index(s):
    key = json.dumps(s, sort_keys=True)
    for i, t in enumerate(styles):
        if json.dumps(t, sort_keys=True) == key:
            return i
    styles.append(dict(s))
    return len(styles) - 1


def text(k, tx, x, y, w, h, role, va='T', ar='H', ha=None):
    n = {'k': k, 't': 'TEX', 'x': x, 'y': y, 'w': w, 'h': h, 'tx': tx, 'ar': ar, 'va': va,
         'sg': [[0, len(tx), style_index(role)]]}
    if ha:
        n['ha'] = ha
    return n


def lines_h(n_lines, role):
    return round(n_lines * role['lh'], 2)


def frame(k, x, y, w, h, c, fill=False, r=None, clip=False):
    n = {'k': k, 't': 'FRA', 'x': x, 'y': y, 'w': w, 'h': h, 'c': c}
    if fill:
        n['f'] = [{'c': CARD_FILL}]
        n['r'] = 4 if r is None else r
    elif r is not None:
        n['r'] = r
    if clip:
        n['clip'] = 1
    return n


def placeholder(k, x, y, w, h, label, fill=True, r=4, icon=None):
    """An image slot: a dashed tile that says what goes there."""
    n = {'k': k, 't': 'PH', 'x': x, 'y': y, 'w': w, 'h': h, 'r': r, 'tx': label}
    if fill:
        n['f'] = [{'c': CARD_FILL}]
    if icon:
        n['icon'] = icon
    return n


def nav(active):
    return {'k': 'Section navigation', 't': 'NAV', 'x': EDGE, 'y': 768, 'w': 614, 'h': 24,
            'active': active, 'items': NAV_ITEMS}


def heading(tx):
    return text('Label', tx, EDGE, EDGE, W, 60, HEADING, ar='W')


def centre(h, has_heading=True):
    """Content sits midway between the title row and the nav (her rule)."""
    return round((434 if has_heading else 404) - h / 2)


slides = []


def slide(name, section, kids, bg=WHITE):
    slides.append({'name': name, 'bg': bg, 'ink': INK, 'section': section,
                   'root': {'k': name, 't': 'FRA', 'x': 0, 'y': 0, 'w': 1280, 'h': 832, 'clip': 1, 'c': kids}})


def divider(name, title, section, active):
    t = text('Chapter title', title, EDGE, EDGE, W, 79, CHAPTER)
    slide(name, section, [t, nav(active)], bg=DIVIDER_BG)


# ── shared pieces ───────────────────────────────────────────────────────
CASE_TITLE = 'Making product status\nimpossible to miss'


def title_row():
    return frame('Title row', EDGE, EDGE, W, 157, [
        text('Case title', CASE_TITLE, 0, 0, 800, 157, TITLE_PAGE, va='C'),
        text('Company', 'Elastic Path · 2024 · Shipped', 700, 0, 500, 28, META, ar='W', ha='R'),
    ])


def titled_card(k, x, w, h, title, body, body_lines):
    bh = lines_h(body_lines, BODY)
    return frame(k, x, 0, w, h, [
        text('Title', title, PAD, PAD, w - 2 * PAD, 32, CARD_TITLE, ar='W'),
        text('Body', body, PAD, h - PAD - bh, w - 2 * PAD, bh, BODY, va='B'),
    ], fill=True)


def icon_card(k, x, w, h, words, n_lines):
    wh = lines_h(n_lines, WORDS)
    return frame(k, x, 0, w, h, [
        placeholder('Icon', PAD, PAD, 60, 60, '', fill=False),
        text('Body', words, PAD, h - PAD - wh, w - 2 * PAD, wh, WORDS, va='B'),
    ], fill=True, clip=True)


def screen_and_list(label, items):
    """A screen on the left, the points it makes on the right (like #35)."""
    sw, sh = 640, 460
    lx = sw + 48
    lw = W - lx
    kids, y = [], 0
    for i, (tx, n_lines) in enumerate(items):
        h = lines_h(n_lines, BODY)
        kids.append(text(f'Item {i + 1}', tx, 0, y, lw, h, BODY))
        y += h + 16
    list_h = y - 16
    return frame('Content', EDGE, centre(sh), W, sh, [
        placeholder('Screen', 0, 0, sw, sh, label),
        frame('List', lx, round((sh - list_h) / 2), lw, list_h, kids),
    ])


# ── 1–2 · title pages (mirror #7 and #8) ───────────────────────────────
slide('EP1', 'ep title', [
    title_row(),
    placeholder('Hero', EDGE, 252, W, 540, 'Hero image: the redesigned product page', r=16),
])

slide('EP2', 'ep title', [
    title_row(),
    frame('Role and team', EDGE, 716, W, 76, [
        frame('Row', 0, 0, W, 32, [
            text('Label', 'Role', 0, 0, 70, 32, ROLE_LABEL, ar='W'),
            text('Value', 'Sole UX Researcher + Designer', 78, 0, W - 78, 32, ROLE_VALUE, ar='W'),
        ]),
        frame('Row', 0, 44, W, 32, [
            text('Label', 'Team', 0, 0, 70, 32, ROLE_LABEL, ar='W'),
            text('Value', 'Product Manager, Developers, Tech Lead', 78, 0, W - 78, 32, ROLE_VALUE, ar='W'),
        ]),
    ]),
])

# ── context ─────────────────────────────────────────────────────────────
divider('EP3', 'Context', 'ep context', 'context')

CARD_H = 280
slide('EP4', 'ep context', [
    heading('How this became a priority'),
    frame('Story cards', EDGE, centre(CARD_H), W, CARD_H, [
        titled_card('Card / Signal', 0, COL4, CARD_H, 'Signal',
                    'Repeated Slack support tickets: products not appearing on merchant storefronts, costing revenue.', 5),
        titled_card('Card / Root cause', (COL4 + GRID), COL4, CARD_H, 'Root cause',
                    'The UI gave false confidence. Backend state and status indicators were out of sync.', 5),
        titled_card('Card / History', 2 * (COL4 + GRID), COL4, CARD_H, 'History',
                    'Past Jira tickets showed the issue had been backlogged multiple times.', 4),
        titled_card('Card / Pitch', 3 * (COL4 + GRID), COL4, CARD_H, 'Pitch',
                    'I brought it to the design team and influenced product to prioritize it for the next quarter.', 4),
    ]),
    nav('context'),
])

TIMELY_H = 200
slide('EP5', 'ep context', [
    heading('Why it was timely'),
    frame('Story cards', EDGE, centre(TIMELY_H), W, TIMELY_H, [
        titled_card('Card / PLG rebrand', 0, COL2, TIMELY_H, 'PLG rebrand',
                    'The company was modernizing its UI as part of a product-led growth rebrand.', 2),
        titled_card('Card / Lost demos', COL2 + GRID, COL2, TIMELY_H, 'Lost demos',
                    'Sales was losing demos to competitors with cleaner, more modern interfaces.', 2),
    ]),
    nav('context'),
])

GOAL_H = 210
slide('EP6', 'ep context', [
    heading('Business goals'),
    frame('Goal cards', EDGE, centre(GOAL_H), W, GOAL_H, [
        icon_card('Enable rapid customer value', 0, COL3, GOAL_H,
                  'Enable rapid customer value through product-led growth', 2),
        icon_card('Rival competitors', COL3 + GRID, COL3, GOAL_H,
                  'Create a user interface that rivals competitors', 2),
        icon_card('Make the power visible', 2 * (COL3 + GRID), COL3, GOAL_H,
                  'Make the power of the software readily visible to users and prospects', 3),
    ]),
    nav('context'),
])

# ── research ────────────────────────────────────────────────────────────
divider('EP7', 'Research', 'ep research', 'research')

METHODS = [  # (method, purpose, sample, lines in the row)
    ('Heuristic analysis', 'Track and rank usability issues by how critical they were.', 'The legacy product creation flow', 1),
    ('Session replays', 'Find the friction points in how merchandisers actually worked.', '50+ PostHog sessions', 1),
    ('Stakeholder interviews', 'Learn how the system worked. The UI predated me.', 'Technical partners', 1),
    ('Contextual inquiries', 'See how customers use the interface day to day.', '5 remote sessions on Zoom', 1),
    ('Competitive analysis', 'Find patterns and opportunities in other product creation flows.', 'Shopify, Salesforce, Commerce Tools and Wix', 2),
]
COLS = [('Method', 0, 300), ('Purpose', 324, 512), ('Sample', 860, 300)]
rows, ry = [], 0
for i, (*cells, n_lines) in enumerate(METHODS):
    rh = lines_h(n_lines, TABLE_ROW)
    rows.append(frame(f'Row {i + 1}', 0, ry, 1160, rh,
                      [text(name, cell, x, 0, w, rh, TABLE_ROW) for (name, x, w), cell in zip(COLS, cells)]))
    ry += rh + GRID
rows_h = ry - GRID
table_h = PAD + rows_h + PAD
block_h = 31 + GRID + table_h
slide('EP8', 'ep research', [
    heading('How I approached the problem'),
    frame('Methods', EDGE, centre(block_h), W, block_h, [
        frame('Header', PAD, 0, 1160, 31, [text(name, name, x, 0, w, 31, TABLE_HEAD) for name, x, w in COLS]),
        frame('Table', 0, 31 + GRID, W, table_h, [frame('Rows', PAD, PAD, 1160, rows_h, rows)], fill=True, clip=True),
    ]),
    nav('research'),
])

TYPES_H = 200
block_h = 30 + 48 + TYPES_H
top = centre(block_h)
slide('EP9', 'ep research', [
    heading('What I found'),
    text('Lead', 'Two types of merchandisers, with different workflows.', EDGE, top, LEAD_W, 30, LEAD),
    frame('Type cards', EDGE, top + 78, W, TYPES_H, [
        titled_card('Card / Small companies', 0, COL2, TYPES_H, 'Small companies',
                    'One person handles the entire product lifecycle. They need simplicity and reliability.', 2),
        titled_card('Card / Larger companies', COL2 + GRID, COL2, TYPES_H, 'Larger companies',
                    'Specialized roles split the work: product info, hierarchies, pricing. They need coordination, visibility and error prevention.', 3),
    ]),
    nav('research'),
])

PAIN = [('The process felt inefficient and time-consuming.', 2),
        ('Low trust: fear of losing work or making irreversible mistakes.', 3),
        ('Unclear whether a product was actually ready and visible on the storefront.', 3)]
PAIN_H = PAD + lines_h(3, WORDS) + PAD
block_h = 30 + 48 + PAIN_H
top = centre(block_h)
slide('EP10', 'ep research', [
    heading('What I found'),
    text('Lead', 'Different workflows, the same pain points.', EDGE, top, LEAD_W, 30, LEAD),
    frame('Pain cards', EDGE, top + 78, W, PAIN_H, [
        frame(f'Pain {i + 1}', i * (COL3 + GRID), 0, COL3, PAIN_H,
              [text('Body', tx, PAD, PAD, COL3 - 2 * PAD, lines_h(n, WORDS), WORDS)], fill=True)
        for i, (tx, n) in enumerate(PAIN)
    ]),
    nav('research'),
])

JTBD_H = lines_h(3, QUOTE)
slide('EP11', 'ep research', [
    heading('Job to be done'),
    text('Statement', 'Merchandisers need a fast, reliable way to prepare and launch products, so they can get them to market quickly without disrupting revenue.',
         EDGE, centre(JTBD_H), 1100, JTBD_H, QUOTE),
    nav('research'),
])

# ── design ──────────────────────────────────────────────────────────────
divider('EP12', 'Design', 'ep design', 'design')

HMW_H = lines_h(3, QUOTE)
slide('EP13', 'ep design', [
    heading('Design challenge'),
    text('Statement', 'How might we optimize the product creation process to help all users efficiently create products and swiftly start selling them on their storefronts?',
         EDGE, centre(HMW_H), W, HMW_H, QUOTE),
    nav('design'),
])

PRINCIPLE_H = 180
slide('EP14', 'ep design', [
    heading('Design principles'),
    frame('Principle cards', EDGE, centre(PRINCIPLE_H), W, PRINCIPLE_H, [
        icon_card('Different mindsets', 0, COL3, PRINCIPLE_H, 'Design for different mindsets: generalist and specialist.', 2),
        icon_card('Trust', COL3 + GRID, COL3, PRINCIPLE_H, 'Design trust into the process.', 1),
        icon_card('Flexibility', 2 * (COL3 + GRID), COL3, PRINCIPLE_H, 'Design for flexibility.', 1),
    ]),
    nav('design'),
])

slide('EP15', 'ep design', [
    heading('Problems with the legacy experience'),
    screen_and_list('Annotated screenshot: the legacy product creation UI', [
        ('Didn’t follow the merchandiser workflow.', 1),
        ('Status indicators were misleading or easy to miss.', 1),
        ('No clear signal of whether a product would\nappear on the storefront.', 2),
        ('High risk of incomplete or invisible products.', 1),
        ('Created support tickets and lost revenue.', 1),
    ]),
    nav('design'),
])

slide('EP16', 'ep design', [
    heading('New navigation and information architecture'),
    screen_and_list('Screenshot: the new navigation, grouped by type of work', [
        ('Navigation grouped by type of work, the way teams\nactually split responsibilities.', 2),
        ('One progressive structure that works for\ngeneralists and specialists.', 2),
        ('Product status persistently visible at the\ntop of the experience.', 2),
    ]),
    nav('design'),
])

SHOT_H = 300
CAP_H = lines_h(2, WORDS)
SCARD_H = PAD + SHOT_H + 16 + CAP_H + PAD
LEAD2_H = lines_h(2, LEAD)
block_h = LEAD2_H + 48 + SCARD_H
top = centre(block_h)


def screen_card(k, x, label, caption):
    return frame(k, x, 0, COL2, SCARD_H, [
        placeholder('Screen', PAD, PAD, COL2 - 2 * PAD, SHOT_H, label, fill=False),
        text('Caption', caption, PAD, PAD + SHOT_H + 16, COL2 - 2 * PAD, CAP_H, WORDS),
    ], fill=True)


slide('EP17', 'ep design', [
    heading('Status you can’t miss'),
    text('Lead', 'Goal: make it impossible to miss whether a product\nis actually live and visible to shoppers.',
         EDGE, top, LEAD_W, LEAD2_H, LEAD),
    frame('Screens', EDGE, top + LEAD2_H + 48, W, SCARD_H, [
        screen_card('Live / Draft', 0, 'Screenshot: the Live / Draft pill',
                    'The Live / Draft pill is the most\nimportant status indicator.'),
        screen_card('Not ready for storefront', COL2 + GRID, 'Screenshot: the “Not ready for storefront” hover',
                    'A “Not ready for storefront” state,\nexplained on hover.'),
    ]),
    nav('design'),
])

slide('EP18', 'ep design', [
    heading('Form design decisions'),
    screen_and_list('Before / after: the product form', [
        ('Re-architected the form to follow the real\nmerchandiser workflow.', 2),
        ('Progressive disclosure that still supports\nspecialized roles.', 2),
        ('Stronger visual hierarchy and clearer required fields.', 1),
        ('Status and readiness always present\nand understandable.', 2),
    ]),
    nav('design'),
])

# ── outcomes ────────────────────────────────────────────────────────────
divider('EP19', 'Outcomes', 'ep outcomes', 'outcomes')

STATS = [('57%', 'fewer support tickets'), ('33%', 'faster task completion'), ('100%', 'task completion'),
         ('64.3 → 88.5', 'SUS score'), ('4', 'new customers after redesign'), ('7', 'reusable components')]
# hugged stat widths (SF Pro Text Medium 24), measured in the browser
STAT_W = {'57%': 52, '33%': 54, '100%': 65, '64.3 → 88.5': 139, '4': 16, '7': 14}
STAT_CARD_H = 70
grid_h = 2 * STAT_CARD_H + GRID
block_h = LEAD2_H + 48 + grid_h
top = centre(block_h)
cards = []
for i, (stat, words) in enumerate(STATS):
    sw = STAT_W[stat]
    cards.append(frame(f'Stat / {words}', (i % 3) * (COL3 + GRID), (i // 3) * (STAT_CARD_H + GRID), COL3, STAT_CARD_H, [
        text('Stat', stat, PAD, PAD, sw, 30, STAT, ar='W'),
        text('Body', words, PAD + sw + 16, 21, COL3 - PAD - sw - 16 - PAD, 28, BODY, ar='W'),
    ], fill=True, clip=True))
slide('EP20', 'ep outcomes', [
    heading('Outcomes'),
    text('Lead', 'Shipped. Higher confidence during product creation,\nand a modern UI that supports PLG and sales demos.',
         EDGE, top, LEAD_W, LEAD2_H, LEAD),
    frame('Stats', EDGE, top + LEAD2_H + 48, W, grid_h, cards),
    nav('outcomes'),
])

# ── reflection ──────────────────────────────────────────────────────────
divider('EP21', 'Reflection', 'ep reflection', 'reflection')

slide('EP22', 'ep reflection', [
    heading('What I would improve next time'),
    placeholder('Notes to add', EDGE, centre(116), LEAD_W, 116, 'Add two or three things you would improve next time', fill=False, icon='text'),
    nav('reflection'),
])

LEARN_H = lines_h(2, QUOTE)
block_h = LEARN_H + 48 + LEAD2_H
top = centre(block_h)
slide('EP23', 'ep reflection', [
    heading('Biggest learning'),
    text('Statement', 'Design systems are strongest when they make complex workflows easier to trust.',
         EDGE, top, 1100, LEARN_H, QUOTE),
    text('Lead', 'Encoding product logic, not just visual consistency, gave\nevery team a shared language for draft, ready and live.',
         EDGE, top + LEARN_H + 48, LEAD_W, LEAD2_H, LEAD),
    nav('reflection'),
])

deck = {
    'before': '68',
    'dividers': ['EP3', 'EP7', 'EP12', 'EP19', 'EP21'],
    'sections': {'ep title': 'Elastic Path', 'ep context': 'EP · Context', 'ep research': 'EP · Research',
                 'ep design': 'EP · Design', 'ep outcomes': 'EP · Outcomes', 'ep reflection': 'EP · Reflection'},
    'styles': styles,
    'slides': slides,
}
with open(OUT, 'w') as f:
    json.dump(deck, f, indent=1, ensure_ascii=False)
    f.write('\n')
print(f'{len(slides)} slides, {len(styles)} styles → {os.path.relpath(OUT)}')
