"""Every sculpted surface of the game. See kit.py for how a tile is put together."""
import math
from kit import *

quads = [(2, 2), (6, 2), (2, 6), (6, 6)]
corners = lambda cx, cy, dx, dy, z=0: [(cx + a * dx, cy + b * dy, z) for a in (-1, 1) for b in (-1, 1)]

# ---- Decks ---------------------------------------------------------------------------------------------------------------
t = Tile('deckA')                                   # tread plates, bolted down, with a drain between them
t.add('d', slab(8, 8, .02, .01), (4, 4, -.12))
for x, y in quads:
    t.add('h', plate(3.86, 3.86, .12, .3, .05), (x, y, 0, 0, 1, t.tone(.1)))
    t.add('s', hexbolt(.1, .06), corners(x, y, 1.62, 1.62, .12))
    t.add('l', block([(-.21, 0), (-.1, -.06), (.1, -.06), (.21, 0), (.1, .06), (-.1, .06)], .06, .035), [(x - 1.3 + i * .52, y - 1.3 + j * .52, .12, 45 if (i + j) % 2 else -45) for i in range(6) for j in range(6)])
t = Tile('deckB')                                   # long planks with a service hatch
t.add('d', slab(8, 8, .02, .01), (4, 4, -.14))
for k, (y, h) in enumerate(((.95, 1.8), (3, 2.1), (5.15, 2.1), (7.15, 1.75))):
    cut = (2.2, 5.6, 3.4, 1.4)[k]
    for a, b in ((cut, cut + 8 - 3.7), (cut + 4.3, cut + 8)):
        t.add('h', plate(b - a - .12 if k != 1 else b - a - .12, h, .12, .16, .05), ((a + b) / 2, y, 0, 0, 1, t.tone(.12)))
        t.add('s', hexbolt(.08, .05), [((a + .3 if s < 0 else b - .3), y + e * (h / 2 - .25), .12) for s in (-1, 1) for e in (-1, 1)])
t.add('d', plate(2.5, 1.65, .13, .3, .02), (4.2, 5.15, .01)); t.add('l', plate(2.3, 1.45, .12, .26, .05), (4.2, 5.15, .05))
t.add('s', ring(.3, .2, .08), [(3.5, 5.15, .16), (4.9, 5.15, .16)]); t.add('s', slab(.2, .5, .09, .03), [(4.2, 4.35, .12), (4.2, 5.95, .12)])
t.add('l', slab(1.1, .07, .06, .03), [(x, y, .12) for x in (1.4, 6.9) for y in (2.5, 2.75, 3, 3.25, 3.5)])
t = Tile('deckC')                                   # plates round an open cable channel under bars
t.add('d', slab(8, 8, .02, .01), (4, 4, -.5))
for x in (1.45, 6.55):
    for y, h in ((1.3, 2.5), (4.05, 2.8), (6.8, 2.5)):
        t.add('h', plate(2.8, h, .5, .22, .05), (x, y, -.38, 0, 1, t.tone(.1))); t.add('s', hexbolt(.09, .05), corners(x, y, 1.15, h / 2 - .25, .12))
for x, r, m in ((3.35, .14, 'c'), (3.65, .1, 'l'), (4, .2, 's'), (4.4, .12, 'c'), (4.68, .09, 'l')): t.add(m, rod(r, 8, 'y', 12), (x, 4, -.4 + r))
t.add('h', slab(2.5, .16, .14, .04), [(4, y, 0) for y in (.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5)]); t.add('s', slab(1.5, .3, .1, .04), [(4, 2, -.3), (4, 6, -.3)])
t = Tile('grate')                                   # open grating over a dim red underfloor
t.add('g', slab(8, 8, .02, .01), (4, 4, -.6))
t.add('s', rod(.22, 8, 'x', 14), [(4, 1.2, -.45), (4, 5.1, -.45)]); t.add('l', rod(.13, 8, 'y', 12), [(2.6, 4, -.4), (6.9, 4, -.35)])
for x, y in quads:
    t.add('h', slab(3.4, .1, .2, .03), [(x, y - 1.6 + k * .2, -.16) for k in range(17)]); t.add('h', slab(.12, 3.4, .2, .03), [(x + a, y, -.1) for a in (-1.1, 0, 1.1)])
t.add('f', slab(8, .5, .3, .07), [(4, 0, -.1), (4, 4, -.1)]); t.add('f', slab(.5, 8, .3, .07), [(0, 4, -.1), (4, 4, -.1)])
t.add('s', hexbolt(.09, .06), [(a, b, .2) for a in (0, 4) for b in (1, 2, 3, 5, 6, 7)] + [(b, a, .2) for a in (0, 4) for b in (1, 2, 3, 5, 6, 7)])
t = Tile('pad')                                     # landing pad: heavy wedge plates in a raised frame, lamps at the corners
t.add('d', slab(8, 8, .02, .01), (4, 4, -.12)); t.add('y', slab(8, .34, .24, .07), [(4, 0, 0)]); t.add('y', slab(.34, 8, .24, .07), [(0, 4, 0)])
for k, (px, py) in enumerate(((4, 2.2), (4, 5.8))): t.add('h', plate(7.2, 3.3, .12, .5, .05), (px, py, 0, 0, 1, t.tone(.06)))
t.add('l', slab(5.6, .16, .07, .03), [(4, y + k * .3, .12) for y in (2.2, 5.8) for k in (-3, -2, -1, 1, 2, 3)]); t.add('f', plate(2, .34, .1, .1, .04), [(4, 2.2, .12), (4, 5.8, .12)])
t.add('g', disc(.16, .12, .04, 12), [(.0, .0, .22)]); t.add('s', ring(.3, .19, .12), [(0, 0, .22)]); t.add('s', hexbolt(.1, .06), [(a, b, .12) for a in (.75, 7.25) for b in (.95, 3.45, 4.55, 7.05)])
t = Tile('slag')                                    # foundry floor: buckled plates with heat in the cracks
t.add('d', slab(8, 8, .02, .01), (4, 4, -.2)); t.add('g', slab(1, 1, .03, .01), [(1.6, 2.2, -.18, 20, 2.4), (5.9, 5.4, -.18, 50, 2.9), (6.8, 1, -.18, 0, 1.3)])
for (x, y), p in cells(t.r, 13, 8, 8, 1):
    t.add('h', block(inset(p, t.r.choice((.02, .03, .05, .1))), .26, .07) + f' | rot({f(t.r.uniform(-1.6, 1.6))},{f(t.r.uniform(-1.6, 1.6))},0)', (x, y, t.r.uniform(-.14, -.06), 0, 1, t.tone(.2)))
lumps = [rock(t.r, 7, .5) for _ in range(4)]
for e in lumps: t.add('r', e, t.spread(13, .1, (.1, .38), .2))

# ---- Ceilings and trim ---------------------------------------------------------------------------------------------------
t = Tile('ceilA')                                   # ribbed panels, with a pair of tubes in every other bay
t.add('d', slab(8, 8, .02, .01), (4, 4, -.3)); t.add('f', slab(8, .5, .42, .1), [(4, 0, -.1), (4, 4, -.1)])
for x, y in quads:
    t.add('h', slab(1.2, 3.4, .16, .05), [(x - 1.35, y, -.16, 0, 1, t.tone(.1)), (x + 1.35, y, -.16, 0, 1, t.tone(.1))])
    t.add('f', slab(.16, 3.3, .3, .05), [(x - .62, y, -.2), (x + .62, y, -.2)])
    t.add('l', slab(.9, .09, .07, .03), [(x + s * 1.35, y + k * .3, 0) for s in (-1, 1) for k in range(-3, 4)])
    if (x, y) in ((2, 2), (6, 6)):
        t.add('m', slab(1.02, 3, .05, .02), (x, y, -.28)); t.add('g', rod(.085, 2.5, 'y', 14), [(x - .24, y, -.1), (x + .24, y, -.1)])
        t.add('s', slab(.9, .2, .26, .06), [(x, y - 1.32, -.24), (x, y + 1.32, -.24)])
    else: t.add('h', slab(1, 3.1, .12, .04), (x, y, -.24, 0, 1, -.1)); t.add('l', slab(.6, .07, .06, .02), [(x, y + k * .22, -.12) for k in range(-4, 5)])
t.add('s', hexbolt(.1, .07), [(x + .5, y, .32) for x in range(8) for y in (0, 4)])
t = Tile('ceilB')                                   # ducts and pipe runs under the deck above
t.add('d', slab(8, 8, .02, .01), (4, 4, -.3)); t.add('h', slab(8, 1.9, .9, .25), (4, 1.6, -.3)); t.add('f', slab(.3, 2.2, 1, .12), [(1.2, 1.6, -.3), (5.2, 1.6, -.3)])
t.add('d', slab(1.9, 1.1, .04, .01), (3.2, 1.6, .6)); t.add('l', slab(1.9, .12, .12, .04), [(3.2, 1.6 + k * .24, .58) for k in (-2, -1, 0, 1, 2)])
for y, r, m in ((3.25, .24, 'c'), (3.8, .16, 's'), (4.2, .16, 's'), (4.85, .34, 'h'), (7.4, .2, 'c')):
    t.add(m, rod(r, 8, 'x', 18), (4, y, r - .1)); t.add('s', rod(r + .07, .24, 'x', 18), [(2.6, y, r - .1), (6.6, y, r - .1)])
t.add('f', slab(.3, 2.6, .3, .06), [(.2, 4, -.25), (4.4, 4, -.25)]); t.add('f', slab(7.4, 1.3, .22, .06), (4, 6.2, -.3)); t.add('m', slab(6.8, .8, .05, .02), (4, 6.2, -.1)); t.add('g', rod(.1, 6, 'x', 14), (4, 6.2, .06)); t.add('s', slab(.22, .6, .3, .06), [(.95, 6.2, -.1), (4, 6.2, -.1), (7.05, 6.2, -.1)])
t = Tile('crownA', 8, 4)                            # trim: lamps behind a brow
t.add('d', slab(8, 4, .02, .01), (4, 2, -.2)); t.add('h', slab(8, 1.05, .5, .18), (4, .55, -.2)); t.add('f', slab(8, .5, .36, .1), (4, 3.7, -.2))
t.add('m', slab(8, 1.6, .05, .02), (4, 2.25, -.2)); t.add('g', rod(.07, 8, 'x', 12), (4, 1.62, -.04)); t.add('f', slab(.34, 1.7, .3, .08), [(0, 2.25, -.2), (4, 2.25, -.2)]); t.add('s', ring(.12, .06, .06), [(0, 2.4, .1), (4, 2.4, .1)])
t.add('s', hexbolt(.11, .08), [(.5 + k, .55, .3) for k in range(8)]); t.add('c', rod(.1, 8, 'x', 12), [(4, 1.35, -.06), (4, 3.08, -.06)])
t = Tile('crownB', 8, 4)                            # trim: a cable tray
t.add('d', slab(8, 4, .02, .01), (4, 2, -.3)); t.add('h', slab(8, .6, .5, .14), [(4, .32, -.2), (4, 3.66, -.2)])
for y, r, m in ((1, .16, 'c'), (1.4, .2, 's'), (1.82, .13, 'l'), (2.12, .13, 'c'), (2.55, .22, 's'), (3, .14, 'c')): t.add(m, tube([(x, yy, 0) for x, yy, _ in across(t.r, y, 8, 8, .05)], r), (0, 0, r - .25))
t.add('f', slab(.42, 3, .34, .08), [(1, 2, -.05), (5, 2, -.05)]); t.add('g', slab(.16, .9, .06, .02), [(1, 2, .28), (5, 2, .28)]); t.add('s', hexbolt(.1, .07), [(1, .75, .29), (1, 3.2, .29), (5, .75, .29), (5, 3.2, .29)])

# ---- Walls ---------------------------------------------------------------------------------------------------------------
t = Tile('techA')                                   # clean panels with a lit slot and cooling fins
t.add('d', slab(8, 8, .02, .01), (4, 4, -.2))
for k, (x, y) in enumerate(quads):
    t.add('h', plate(3.84, 3.84, .2, .4, .06), (x, y, -.12, 0, 1, t.tone(.06))); t.add('l', plate(3, 1.7, .14, .5, .07), (x, y - .85, .06, 0, 1, t.tone(.05)))
    t.add('d', slab(3.2, .3, .02, .01), (x, y + .55, .07)); t.add('g', slab(3, .14, .05, .02), (x, y + .55, .07)); t.add('f', slab(.13, .75, .2, .05), [(x - 1.4 + j * .28, y + 1.25, .04) for j in range(11)])
    t.add('s', hexbolt(.08, .05), corners(x, y, 1.62, 1.55, .08))
t = Tile('techB')                                   # a big framed panel, ribs and a round port
t.add('d', slab(8, 8, .02, .01), (4, 4, -.3)); t.add('h', plate(5, 7.7, .24, .7, .08), (2.65, 4, -.14)); t.add('l', plate(4.2, 3, .16, .5, .08), (2.65, 2, .08)); t.add('h', plate(2.5, 2.2, .2, .4, .08), [(6.6, 1.2, -.12, 0, 1, .05), (6.6, 6.8, -.12, 0, 1, -.05)])
t.add('f', slab(2.5, .24, .34, .09), [(6.6, 2.75 + k * .42, -.2) for k in range(7)]); t.add('f', ring(1.35, 1.02, .22), (2.65, 5.7, .06)); t.add('d', disc(1.05, .03, .01), (2.65, 5.7, .08)); t.add('l', disc(.5, .2, .08), (2.65, 5.7, .06)); t.add('g', ring(.86, .74, .06), (2.65, 5.7, .09))
t.add('f', slab(.16, .9, .12, .04), [(2.65 + .78 * math.cos(a * math.pi / 3), 5.7 + .78 * math.sin(a * math.pi / 3), .1, a * 60 + 90, .62) for a in range(6)]); t.add('s', hexbolt(.1, .06), corners(2.65, 4, 2.2, 3.35, .1) + corners(6.6, 1.2, .95, .8, .08) + corners(6.6, 6.8, .95, .8, .08)); t.add('g', slab(2.6, .1, .05, .02), (2.65, 3.75, .1))
t = Tile('rustA')                                   # old hull: lapped plates, rivet rows, patches
t.add('d', slab(8, 8, .02, .01), (4, 4, -.2))
for k, y in enumerate((1.4, 4.1, 6.75)):
    for j in range(2):
        w = (4.6, 3.4) if k % 2 else (3.1, 4.9); x = (w[0] / 2 if j == 0 else w[0] + w[1] / 2) + k * 1.3
        t.add('h', slab(w[j] + .1, 2.75, .16, .04) + f' | rot({f(1.2 + t.r.uniform(-.3, .3))},{f(t.r.uniform(-.5, .5))},0)', (x, y, -.12 + t.r.uniform(0, .05), 0, 1, t.tone(.22)))
        t.add('s', dome(.075, .7), [(x - w[j] / 2 + .25 + i * (w[j] - .5) / round(w[j] * 2.2), y + e * 1.15, .07) for i in range(round(w[j] * 2.2) + 1) for e in (-1, 1)])
t.add('r', plate(1.5, 1.1, .1, .14, .04), [(2.2, 4.4, .08, 8, 1, .1), (6.3, 1.6, .08, -5, .8, -.1)]); t.add('s', dome(.07, .7), corners(2.2, 4.4, .6, .4, .18)); t.add('f', slab(.34, 8, .34, .1), (5.35, 4, -.08)); t.add('s', dome(.08, .7), [(5.35, .25 + k * .5, .26) for k in range(16)])
for k in range(3): t.add('h', f'extrude2d({pts([(0, 0), (.5, .1), (.9, -.06), (1.1, .25), (.6, .34), (.1, .3)])},0,0.07)', (t.r.uniform(0, 8), t.r.uniform(0, 8), .06, t.r.uniform(-30, 30), 1, .25))
t = Tile('pillar')
t.add('d', slab(8, 8, .02, .01), (4, 4, -.3)); t.add('h', slab(2.9, 7.6, .4, .14), [(1.75, 4, -.2), (6.25, 4, -.2)]); t.add('f', slab(8, .5, .62, .14), [(4, 0, -.25)]); t.add('g', slab(.36, .62, .06, .02), [(4, .9 + k, -.2) for k in range(7)]); t.add('f', slab(.16, 8, .3, .06), [(3.5, 4, -.25), (4.5, 4, -.25)])
t.add('l', slab(1.9, 1.5, .1, .05), [(1.75, 2, .18), (6.25, 2, .18), (1.75, 6, .18), (6.25, 6, .18)]); t.add('f', slab(1.9, .14, .14, .04), [(x, 3.5 + k * .28, .16) for x in (1.75, 6.25) for k in range(5)]); t.add('s', hexbolt(.11, .08), [(.5 + k, 0, .35) for k in range(8)] + corners(1.75, 4, 1.2, 3.4, .18) + corners(6.25, 4, 1.2, 3.4, .18))

# ---- Rock and ground -----------------------------------------------------------------------------------------------------
t = Tile('basalt')                                  # cooled lava columns, snapped off at different heights
t.add('d', slab(8, 8, .02, .01), (4, 4, -.75)); t.add('g', slab(1, 1, .03, .01), [(2, 2.6, -.72, 0, 2.2), (6.2, 6.1, -.72, 0, 2.6)]); x = 0; w = []
while sum(w) < 7.4: w.append(t.r.uniform(.62, 1.15))
w = [v * 8 / sum(w) for v in w]
for v in w:
    y = t.r.uniform(0, 3); end = y + 8
    while y < end - .01:
        h = min(t.r.uniform(1.3, 3.6), end - y); h = end - y if end - y - h < .8 else h; r = v * .56
        t.add('h', f'cyl({f(r)},{f(h - .05)},segs=6,axis=y) | bevel(sharp,.05)', (x + v / 2, y + h / 2, t.r.uniform(-.42, 0), 0, 1, t.tone(.22))); y += h
    x += v
for k in range(3): t.add('r', rock(t.r, 7, .5), t.spread(6, lambda x, y: t.r.uniform(-.2, .1), (.2, .55), .2))
def strata(name, n, stretch, gap, tilt, deep, tone=.16, loose=0):
    t = Tile(name); t.add('d', slab(8, 8, .02, .01), (4, 4, -deep))
    for (x, y), p in cells(t.r, n, 8, 8, 1, stretch):
        t.add('h', block(inset(p, gap), deep, .1) + f' | rot({f(t.r.uniform(-tilt, tilt))},{f(t.r.uniform(-tilt, tilt))},0)', (x, y, t.r.uniform(-deep * .75, 0), 0, 1, t.tone(tone)))
    for k in range(3 if loose else 0): t.add('r', rock(t.r, 7, .5), t.spread(loose, lambda x, y: t.r.uniform(-.1, .05), (.15, .5), .2))
    return t
strata('cliff', 30, 2.3, .015, 5, .5, .16, 6)        # broken ledges
strata('sandstone', 26, 4.2, .01, 3.5, .42, .18)     # long soft beds
strata('glacier', 24, 1.5, .012, 6, .6, .1)          # leaning ice
t = strata('iceA', 11, 1, .006, 1.2, .14, .06)           # pack ice: floes with their rims crushed up
for k in range(4): t.add('r', rock(t.r, 6, .4), t.spread(7, lambda x, y: t.r.uniform(-.16, -.04), (.1, .34), .12))
t = Tile('regolith')                                # grey dust, craters and stones
t.add('h', slab(8, 8, .02, .01), (4, 4, -.02))
def crater(t, x, y, r): t.add('h', f'revolve({pts([(0, .01), (r * .55, .02), (r * .8, r * .12), (r * .95, r * .22), (r * 1.1, r * .17), (r * 1.4, r * .05), (r * 1.75, 0), (0, -.1)])}, segs=26)', (x, y, 0, 0, 1, t.tone(.05)))
for x, y, r in ((2.2, 2.4, .95), (6, 5.7, .6), (5.3, 1.2, .3), (1, 6, .4), (3.6, 6.9, .22), (7.2, 3, .25), (3.9, 4.3, .18)): crater(t, x, y, r)
for k in range(5): t.add('r', rock(t.r, 7, .45), t.spread(22, -.03, (.05, .22), .2))
for k in range(2): t.add('r', rock(t.r, 8, .5), t.spread(3, -.05, (.35, .6), .15))
t = Tile('dunes')                                   # wind ripples with a few stones
for k in range(16):
    p = across(t.r, k * .5 + .25, 8, 8, .1); s = [(x, y + .16 * math.sin(x / 8 * 2 * math.pi + 1) + .1 * math.sin(x / 4 * 2 * math.pi), 0) for x, y, _ in p]
    t.add('h', tube(s, .3) + ' | scale(1,1,.42)', (0, 0, -.02, 0, 1, t.tone(.05)))
t.add('h', slab(8, 8, .02, .01), (4, 4, -.02))
for k in range(3): t.add('r', rock(t.r, 7, .45), t.spread(6, .03, (.06, .24), .2))

# ---- Grown and alien -----------------------------------------------------------------------------------------------------
t = Tile('chitin')                                  # sinew over bone plates
t.add('d', slab(8, 8, .02, .01), (4, 4, -.5))
for (x, y), p in cells(t.r, 14, 8, 8, 1, .7): t.add('b', block(inset(p, .05), .34, .2, 3) + f' | rot({f(t.r.uniform(-5, 5))},{f(t.r.uniform(-5, 5))},0)', (x, y, t.r.uniform(-.45, -.25), 0, 1, t.tone(.2)))
for k in range(15):
    n = 11; xs = [t.r.uniform(-.55, .55) for _ in range(n)]; xs.append(xs[0]); r = t.r.uniform(.1, .25); x = t.r.uniform(0, 8)
    t.add('h', tube([(a, 8 * j / n, .12 * math.sin(j * 2 * math.pi / n * 2 + k)) for j, a in enumerate(xs)], r), (x, 0, t.r.uniform(-.12, .1), 0, 1, t.tone(.2)))
t.add('g', dome(.2, .7), t.spread(7, -.1, (.5, 1.2), .1)); t.add('h', f'torus(.22,.09)', [(p[0], p[1], -.05) for p in t.pieces[-1][2]])
t = Tile('comb')                                    # wax cells, some capped, some with something in them
W, H = 8 / 7, 1; t.add('d', slab(8, 8, .02, .01), (4, 4, -.6)); bars, caps, eggs = [], [], []
for j in range(8):
    for i in range(7):
        x, y = (i + (j % 2) / 2) * W, j * H
        for a in (0, 60, 120): bars.append((x + math.cos(math.radians(a)) * W / 2, y + math.sin(math.radians(a)) * H * .5, t.r.uniform(-.06, .04), a + 90, 1, t.tone(.14)))
        q = t.r.random(); (caps if q < .22 else eggs if q < .36 else []).append((x, y, 0, 0, t.r.uniform(.9, 1), t.tone(.15)))
t.add('h', slab(.74, .2, .62, .08), [(x, y, z - .55, a, s, k) for x, y, z, a, s, k in bars]); t.add('b', dome(.52, .5), [(x, y, -.18, a, s, k) for x, y, z, a, s, k in caps]); t.add('g', dome(.4, .7), [(x, y, -.4, a, s, k) for x, y, z, a, s, k in eggs])
t = Tile('void')                                    # black glass plates with light in the seams
t.add('g', slab(8, 8, .02, .01), (4, 4, -.4))
for (x, y), p in cells(t.r, 17, 8, 8, 0): t.add('h', block(inset(p, t.r.choice((-.02, -.02, .015, .05))), .4, .12) + f' | rot({f(t.r.uniform(-4, 4))},{f(t.r.uniform(-4, 4))},0)', (x, y, t.r.uniform(-.34, -.12), 0, 1, t.tone(.2)))
for k in range(3): t.add('s', f'cone({f(t.r.uniform(.25, .4))},0.02,{f(t.r.uniform(.5, .8))}) | move(0,0,.3)', t.spread(2, -.15, (.7, 1.2), .2))

# ---- Ground cover: blended over other surfaces, lowest places first --------------------------------------------------------
t = Tile('rubble'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.02))
for k in range(6): t.add('h', rock(t.r, 8, .55), t.spread(9, 0, (.5, 1.15), .2))
for k in range(5): t.add('h', rock(t.r, 7, .5), t.spread(34, 0, (.14, .4), .25))
t = Tile('grass'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.02))
blade = lambda l, w, up: f'extrude2d({pts([(0, -w), (l * .55, -w * .8), (l, 0), (l * .55, w * .8), (0, w)])},0,0.03) | rot(0,{f(-up)},0)'
for k in range(7): t.add('h' if k < 5 else 'l', blade(t.r.uniform(.6, 1.1), t.r.uniform(.035, .06), t.r.uniform(14, 34)), t.spread(230, lambda x, y: t.r.uniform(-.05, .12), (.6, 1.15), .3))
t = Tile('frost'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.02))
for (x, y), p in cells(t.r, 34, 8, 8, 0): t.add('h', block(inset(p, .02), .2, .07) + f' | rot({f(t.r.uniform(-5, 5))},{f(t.r.uniform(-5, 5))},0)', (x, y, t.r.uniform(-.1, .05), 0, 1, t.tone(.1)))
for k in range(4): t.add('l', f'cone(.16,.01,.6) | rot({f(t.r.uniform(40, 70))},0,0)', t.spread(9, .1, (.5, 1.2), .1))
t = Tile('roots'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.02))
for k in range(16): t.add('h', tube(wander(t.r, 0, 0, t.r.uniform(0, 6.28), 11, .42, .5), t.r.uniform(.06, .17)), (t.r.uniform(0, 8), t.r.uniform(0, 8), t.r.uniform(0, .12), 0, 1, t.tone(.2)))
t.add('b', dome(.22, .7), t.spread(30, 0, (.4, 1.2), .2)); t.add('g', dome(.12, .8), t.spread(9, .06, (.6, 1.1), .1))

# ---- Station walls: 8 wide, 16 high, with a heavy foot at the bottom and a lit conduit a little above the middle -------------
def bulkhead(name, upper=True, lower=True, foot=True):
    t = Tile(name, 8, 16); t.add('d', slab(8, 16, .02, .01), (4, 8, -.4))
    for on, y, h in ((upper, 3.15, 5.9), (lower, 10.5, 6.2)):
        if not on: continue
        t.add('h', plate(7.7, h, .3, .55, .08), (4, y, -.25, 0, 1, t.tone(.08))); t.add('l', plate(6.1, h - 1.5, .12, .4, .06), (4, y, .02, 0, 1, t.tone(.06))); t.add('s', hexbolt(.1, .07), [(4 + a * 3.35, y + b * (h / 2 - .4), .05) for a in (-1, -.33, .33, 1) for b in (-1, 1)])
    t.add('c', rod(.12, 8, 'x', 12), [(4, 6.42, -.2), (4, 7.1, -.2)]); t.add('g', slab(3, .07, .06, .02), [(2, 6.76, -.3), (6, 6.76, -.3)]); t.add('f', slab(.3, 1.1, .3, .07), [(0, 6.76, -.3), (4, 6.76, -.3)])
    if foot:
        t.add('f', slab(8, 2.2, .6, .22), (4, 14.95, -.3)); t.add('y', slab(.26, 1.25, .12, .04), [(.5 + k, 14.95, .28, 24) for k in range(8)]); t.add('f', slab(8, .2, .16, .05), [(4, 14.05, .25), (4, 15.85, .25)])
    return t
t = bulkhead('wallLower'); t.add('h', plate(2.2, 1.5, .2, .25, .06), (5.4, 10.1, .12)); t.add('s', slab(.12, .6, .1, .03), (6.1, 10.1, .3)); t.add('l', slab(1.2, .08, .06, .02), [(2.4, 9.6 + k * .24, .13) for k in range(6)])
t = bulkhead('wallVent'); t.add('f', plate(5.6, 4.2, .26, .3, .08), (4, 10.5, .08)); t.add('d', slab(5, 3.6, .02, .01), (4, 10.5, .34)); t.add('l', slab(4.9, .3, .05, .02) + ' | rot(38,0,0)', [(4, 8.95 + k * .34, .42) for k in range(10)]); t.add('f', slab(.2, 3.7, .3, .06), [(4, 10.5, .36)])
t = bulkhead('wallDoor', False, False)
t.add('f', slab(.9, 13.4, .7, .2), [(.55, 7, -.35), (7.45, 7, -.35)]); t.add('f', slab(8, .9, .74, .2), [(4, .5, -.35), (4, 13.5, -.35)])
t.add('h', slab(2.9, 12, .3, .08), [(2.5, 7, -.35, 0, 1, .04), (5.5, 7, -.35, 0, 1, -.04)]); t.add('l', slab(2.2, .34, .16, .06), [(x, 1.9 + k * .95, -.06) for x in (2.4, 5.6) for k in range(11) if k not in (4, 5, 6)])
t.add('s', slab(.5, .62, .16, .06), [(4 + (.16 if k % 2 else -.16), 1.5 + k * .66, -.06) for k in range(17)]); t.add('f', disc(1.45, .34, .12), (4, 6.7, -.02)); t.add('s', 'torus(.95,.13)', (4, 6.7, .4)); t.add('s', slab(.16, 1.9, .14, .05), [(4, 6.7, .3, a) for a in (0, 60, 120)]); t.add('e', disc(.2, .1, .03, 12), (4, 6.7, .42))
t = bulkhead('wallPipes')
for x, r, m in ((1.1, .42, 'c'), (2.2, .3, 'l'), (2.95, .22, 's'), (6.6, .46, 'h')):
    t.add(m, rod(r, 13.7, 'y', 20), (x, 6.9, .12 + r)); t.add('s', rod(r + .1, .24, 'y', 20), [(x, y, .12 + r) for y in (2, 2.3, 5.5, 8.9, 9.2, 12.2)]); t.add('f', slab(r * 2 + .5, .3, r + .3, .08), [(x, y, .05) for y in (4, 10.9)])
t.add('c', rod(.2, 3.6, 'x', 16), (4.75, 8.2, .4)); t.add('e2'[0], disc(.16, .16, .04, 12), (4.8, 10.2, .85)); t.add('r', 'torus(.62,.1)', (4.8, 10.2, .85)); t.add('r', slab(.12, 1.2, .1, .03), [(4.8, 10.2, .8, a) for a in (0, 60, 120)]); t.add('s', rod(.2, 2.1, 'y', 14), (4.8, 9.2, .45))
t = bulkhead('wallComputer', True, False); t.add('h', plate(7.7, 6.4, .3, .4, .08), (4, 10.5, -.25))
for x, y, w, h in ((2.2, 9, 3, 2.3), (5.8, 9, 3, 2.3)):
    t.add('f', plate(w + .4, h + .4, .22, .25, .08), (x, y, .02)); t.add('d', slab(w, h, .02, .01), (x, y, .24)); t.add('n', slab(1, .09, .03, .01), [(x - w / 2 + .62 + t.r.uniform(-.1, .1), y - h / 2 + .28 + k * .25, .25, 0, t.r.uniform(.6, 1)) for k in range(8)]); t.add('n', slab(.1, .09, .03, .01), [(x + .3 + i * .2, y + h / 2 - .2 - j * .16, .25) for i in range(6) for j in range(t.r.randint(1, 8))])
t.add('f', slab(7, 2.2, .5, .25) + ' | rot(-9,0,0)', (4, 12, -.1)); t.add('l', slab(.34, .26, .12, .05), [(1 + i * .44, 11.5 + j * .36, .36 + j * -.05, 0, 1, t.tone(.25)) for i in range(14) for j in range(4) if (i * 7 + j * 3) % 5]); t.add('a', slab(.22, .12, .08, .02), [(1 + i * .88, 10.75, .3) for i in range(8)]); t.add('e', disc(.09, .12, .02, 10), [(1.45 + i * 1.76, 10.75, .3) for i in range(4)])

def cladding(name):
    t = Tile(name, 8, 12); t.add('d', slab(8, 12, .02, .01), (4, 6, -.3)); t.add('h', rod(.3, 12, 'y', 14) + ' | scale(1,1,.8)', [(.4 + k * .6, 6, -.26, 0, 1, t.tone(.05)) for k in range(13)])
    t.add('f', slab(8, .95, .42, .12), (4, 6, -.2)); t.add('f', slab(.6, 12, .5, .14), (0, 6, -.25)); t.add('s', hexbolt(.09, .06), [(.5 + k, y, .22) for k in range(8) for y in (5.75, 6.25)] + [(0, .4 + k * .8, .25) for k in range(15)]); t.add('f', slab(8, .3, .36, .1), (4, 0, -.2)); return t
cladding('wallUpper')
t = cladding('wallWindows')
for x in (2.2, 5.8):
    t.add('f', plate(2.9, 9, .5, .5, .14), (x, 6, -.1)); t.add('d', plate(2.2, 8.3, .02, .4, .01), (x, 6, .4)); t.add('k', plate(2.1, 3.6, .03, .4, .02), [(x, 3.85, .41), (x, 8.15, .41)]); t.add('f', slab(2.3, .22, .12, .04), [(x, y, .4) for y in (6, 3.2, 8.8)]); t.add('f', slab(.12, 8.2, .12, .04), (x + .35, 6, .4)); t.add('a', slab(.3, .12, .04, .01), [(x - .5, 4.6, .42), (x - .2, 4.9, .42), (x - .6, 9.6, .42)])
t = cladding('wallSign')                            # a junction box with its cables
t.add('h', plate(4.4, 3.4, .5, .4, .12), (4, 3.1, .05)); t.add('l', plate(3.6, 2.6, .12, .3, .05), (4, 3.1, .55)); t.add('s', slab(.18, .9, .14, .05), (5.5, 3.1, .65)); t.add('a', disc(.12, .08, .02, 10), [(2.8 + k * .4, 2.2, .66) for k in range(3)]); t.add('l', slab(1.6, .09, .06, .02), [(3.4, 2.9 + k * .25, .66) for k in range(5)])
for k in range(5): t.add('cscls'[k], tube([(2.6 + k * .7, 4.6, .3), (2.6 + k * .7 + t.r.uniform(-.2, .2), 6, .5), (2.4 + k * .8, 7.6, .25), (2.4 + k * .8 + t.r.uniform(-.2, .2), 12.1, .25)], .13 + .03 * (k % 3)), (0, 0, 0))

# ---- Doors and gates ----------------------------------------------------------------------------------------------------------
t = Tile('gate'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.4)); t.add('h', slab(7.9, 7.9, .3, .1), (4, 4, -.35))
for a in (45, -45): t.add('f', slab(10.6, 1, .36, .14), (4, 4, -.1, a)); t.add('s', hexbolt(.12, .08), [(4 + math.cos(math.radians(a)) * d, 4 + math.sin(math.radians(a)) * d, .26) for d in (-4.4, -3.5, -2.6, 2.6, 3.5, 4.4)])
t.add('f', slab(8, .9, .5, .16), [(4, .3, -.1), (4, 7.7, -.1)]); t.add('h', disc(1.7, .5, .18), (4, 4, 0)); t.add('f', ring(1.25, .95, .2), (4, 4, .48)); t.add('e', disc(.5, .12, .05, 20), (4, 4, .48)); t.add('s', slab(.22, .7, .16, .05), [(4 + 1.5 * math.cos(a * math.pi / 4), 4 + 1.5 * math.sin(a * math.pi / 4), .46, a * 45 + 90, .6) for a in range(8)])
t = Tile('secret'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.35)); t.add('h', plate(3.82, 7.7, .3, .5, .08), [(2.04, 4, -.25, 0, 1, .03), (5.96, 4, -.25, 0, 1, -.03)]); t.add('k', slab(.06, 7, .02, .01), (4, 4, -.3)); t.add('l', plate(2.5, 6, .1, .35, .05), [(2, 4, .03), (6, 4, .03)]); t.add('s', hexbolt(.1, .07), corners(2.04, 4, 1.55, 3.45, .05) + corners(5.96, 4, 1.55, 3.45, .05))
t = Tile('cracked'); t.add('g', slab(8, 8, .02, .01), (4, 4, -.5)); t.add('d', slab(8, 8, .02, .01), (4, 4, -.46, 12, .62))
for (x, y), p in cells(t.r, 15, 8, 8, 0):
    far = math.hypot(x - 4, y - 4); t.add('h', block(inset(p, .09 if far < 2.2 else .03 if far < 3.4 else .005), .34, .05) + f' | rot({f(t.r.uniform(-1, 1) * max(0, 14 - far * 3.5))},{f(t.r.uniform(-1, 1) * max(0, 14 - far * 3.5))},0)', (x, y, -.3 - max(0, .5 - far * .16) * t.r.random(), 0, 1, t.tone(.12)))
for k in range(3): t.add('h', rock(t.r, 6, .4), t.spread(8, -.1, (.1, .35), .2))

# ---- Floors with something to them --------------------------------------------------------------------------------------------
t = Tile('vents'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.9)); t.add('g', disc(1.6, .02, .005), [(x, y, -.88) for x, y in quads])
for x, y in quads:
    t.add('h', f'box(3.9,3.9,.4,z0=0) | cut(cyl(1.62,1.4)) | move(0,0,-.3)', (x, y)); t.add('f', ring(1.8, 1.58, .2), (x, y, .06)); t.add('l', slab(1.4, .5, .07, .03) + ' | rot(32,0,0)', [(x + .92 * math.cos(a * math.pi / 4), y + .92 * math.sin(a * math.pi / 4), -.55, a * 45) for a in range(8)]); t.add('s', disc(.4, .3, .1, 20), (x, y, -.45)); t.add('s', hexbolt(.1, .07), corners(x, y, 1.65, 1.65, .1))
t = Tile('hivefloor'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.4)); bars, caps, eggs = [], [], []
for j in range(8):
    for i in range(7):
        x, y = (i + (j % 2) / 2) * 8 / 7, j
        for a in (0, 60, 120): bars.append((x + math.cos(math.radians(a)) * 4 / 7, y + math.sin(math.radians(a)) * .5, t.r.uniform(-.34, -.22), a + 90, 1, t.tone(.15)))
        (eggs if t.r.random() < .09 else caps).append((x, y, t.r.uniform(-.34, -.16), 0, t.r.uniform(.85, 1), t.tone(.2)))
t.add('h', slab(.74, .26, .34, .1), bars); t.add('b', dome(.6, .32), caps); t.add('g', dome(.42, .6), eggs)
t = Tile('voidfloor'); t.add('g', slab(8, 8, .02, .01), (4, 4, -.3)); t.add('d', slab(8, 8, .02, .01), [(2.2, 6.5, -.27, 8, .6), (6.6, 2, -.27, -20, .5), (6.8, 6.8, -.27, 0, .35)])
def carve(x0, y0, x1, y1, n):
    w, h = x1 - x0, y1 - y0
    if n == 0 or min(w, h) < 1.3 or (n < 3 and t.r.random() < .2):
        t.add('h', plate(w - .05, h - .05, .26, min(.25, w / 4, h / 4), .05), ((x0 + x1) / 2, (y0 + y1) / 2, t.r.uniform(-.28, -.06), 0, 1, t.tone(.2)))
        if min(w, h) > 1.6: t.add('l', plate(w * .6, h * .6, .06, .15, .03), ((x0 + x1) / 2, (y0 + y1) / 2, .16, 0, 1, t.tone(.15)))
        return
    k = t.r.uniform(.35, .65)
    if w > h: carve(x0, y0, x0 + w * k, y1, n - 1); carve(x0 + w * k, y0, x1, y1, n - 1)
    else: carve(x0, y0, x1, y0 + h * k, n - 1); carve(x0, y0 + h * k, x1, y1, n - 1)
carve(0, 0, 8, 8, 5)
t = Tile('lavacrust'); t.add('g', slab(8, 8, .02, .01), (4, 4, -.2))
for k, ((x, y), p) in enumerate(cells(t.r, 26, 8, 8, 0)):
    if k % 4: t.add('h', block(inset(p, t.r.uniform(.05, .22)), .24, .1) + f' | rot({f(t.r.uniform(-4, 4))},{f(t.r.uniform(-4, 4))},0)', (x, y, t.r.uniform(-.22, -.12), 0, 1, t.tone(.25)))
t.add('h', rock(t.r, 7, .3), t.spread(26, -.2, (.12, .4), .25))

# ---- Panels of other worlds -----------------------------------------------------------------------------------------------------
t = Tile('icewall'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.3))
for x, y in quads: t.add('h', plate(3.8, 3.8, .24, .4, .08), (x, y, -.2, 0, 1, t.tone(.06))); t.add('f', plate(2.6, 2.6, .1, .3, .05), (x, y, .02))
for k in range(3): t.add('l', f'revolve({pts([(0, .22), (.4, .19), (.75, .1), (1, .03), (1.15, 0), (0, -.05)])}, segs=18) | scale({f(t.r.uniform(.9, 1.4))},{f(t.r.uniform(.35, .6))},1)', [(t.r.uniform(0, 8), t.r.choice((.1, 4, 3.8)) + t.r.uniform(-.25, .25), 0, t.r.uniform(-12, 12), t.r.uniform(.5, 1.1), t.tone(.06)) for _ in range(7)])
for k in range(6): L = t.r.uniform(.8, 2.1); t.add('l', f'cone({f(t.r.uniform(.12, .22))},.015,{f(L)}) | rot(-90,0,0)', [(t.r.uniform(0, 8), y + L / 2, .12) for y in (.2, 4.2) for _ in range(3)])
t = Tile('container'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.3)); t.add('h', slab(.42, 6.7, .34, .12), [(.45 + k * .62, 4, -.22, 0, 1, t.tone(.06)) for k in range(7)]); t.add('h', slab(1.62, 6.7, .3, .08), [(5.45, 4, -.2), (7.15, 4, -.2)])
t.add('f', slab(8, .62, .55, .12), [(4, .32, -.25), (4, 7.68, -.25)]); t.add('f', slab(.34, 8, .55, .1), [(0, 4, -.25), (4.58, 4, -.25)]); t.add('s', rod(.1, 7, 'y', 12), [(x, 4, .24) for x in (5.1, 5.8, 6.8, 7.5)]); t.add('s', slab(.36, .24, .24, .06), [(x, y, .1) for x in (5.1, 5.8, 6.8, 7.5) for y in (1.2, 2.9, 5.1, 6.8)]); t.add('s', slab(.8, .14, .12, .04), [(5.35, 4, .32), (7.05, 4, .32)])
t = Tile('crystals'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.6))
for k in range(9):
    w, L = t.r.uniform(.3, .62), t.r.uniform(1.6, 3.4); t.add('hhlhk'[k % 5], f'cyl({f(w)},{f(L)},segs=6,axis=y) | add(cone({f(w)},.02,{f(w * 2.2)}) | rot(-90,0,0) | move(0,{f(L / 2 + w * 1.05)},0))' if False else f'loft([(0,{pts([(w * math.cos(a * math.pi / 3), w * math.sin(a * math.pi / 3)) for a in range(6)])}),({f(L)},{pts([(w * .8 * math.cos(a * math.pi / 3), w * .8 * math.sin(a * math.pi / 3)) for a in range(6)])}),({f(L + w * 1.7)},{pts([(w * .05 * math.cos(a * math.pi / 3), w * .05 * math.sin(a * math.pi / 3)) for a in range(6)])})]) | rot({f(t.r.uniform(78, 92))},0,0)', [(t.r.uniform(0, 8), t.r.uniform(0, 8), t.r.uniform(-.5, 0), t.r.uniform(-22, 22) + t.r.choice((0, 180)), t.r.uniform(.6, 1.1), t.tone(.3)) for _ in range(5)])
t = Tile('core'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.6)); t.add('m', slab(8, 1.1, .04, .01), [(4, y, -.52) for y in (1, 3, 5, 7)]); t.add('g', rod(.1, 8, 'x', 12), [(4, y, -.42) for y in (1, 3, 5, 7)]); t.add('h', slab(.3, 8, .5, .14), [(k * 4, 4, -.45, 0, 1, t.tone(.08)) for k in range(2)]); t.add('f', slab(8, .8, .7, .2), [(4, y, -.45) for y in (0, 2, 4, 6)]); t.add('s', hexbolt(.13, .09), [(1 + k * 2, y, .24) for k in range(4) for y in (0, 2, 4, 6)]); t.add('c', rod(.14, 8, 'x', 14), [(4, y, .1) for y in (2.75, 6.75)])
t = Tile('bark'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.3))
for k in range(19):
    xs = [t.r.uniform(-.22, .22) for _ in range(9)]; xs.append(xs[0]); t.add('h', tube([(a, 8 * j / 9, .1 * math.sin(j * 4 * math.pi / 9 + k)) for j, a in enumerate(xs)], t.r.uniform(.16, .3)), (k * 8 / 19, 0, t.r.uniform(-.2, 0), 0, 1, t.tone(.25)))
t = Tile('leaves'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.3))
for k in range(8): L = t.r.uniform(.4, .75); t.add('h' if k < 6 else 'l', f'extrude2d({pts([(-L, 0), (-L * .4, -L * .42), (L * .3, -L * .36), (L, 0), (L * .3, L * .36), (-L * .4, L * .42)])},0,0.04) | rot({f(t.r.uniform(-30, 30))},{f(t.r.uniform(-25, 25))},0)', t.spread(62, lambda x, y: t.r.uniform(-.2, .25), (.7, 1.2), .35))
t = Tile('snow'); t.add('h', slab(8, 8, .02, .01), (4, 4, -.02))          # soft drifts with ice poking through
for k in range(4): r = t.r.uniform(.7, 1.3); t.add('h', f'revolve({pts([(0, .2), (r * .3, .18), (r * .6, .11), (r * .85, .04), (r, 0), (0, -.05)])}, segs=20)', t.spread(16, 0, (.5, 1.3), .03))
for k in range(5): t.add('l', rock(t.r, 6, .55), t.spread(7, -.02, (.1, .3), .08))

# ---- Small parts: posts, girders, barrels, locks, gate frames, solar cells, sludge ---------------------------------------------
t = Tile('buffer'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.5)); t.add('y', slab(7.6, 1.3, .7, .3), [(4, 1 + k * 2, -.5, 0, 1, t.tone(.1)) for k in range(4)]); t.add('f', slab(.9, 8, .5, .14), [(.45, 4, -.25), (7.55, 4, -.25)]); t.add('s', hexbolt(.24, .16), [(x, 1 + k * 2, .22) for x in (.45, 7.55) for k in range(4)])
t = Tile('truss', 8, 3); t.add('d', slab(8, 3, .02, .01), (4, 1.5, -.6))
L = math.hypot(1, 2.2); a = math.degrees(math.atan2(2.2, 1))
t.add('h', slab(L, .28, .24, .06), [(k + .5, 1.5, -.4 + .12 * (k % 2), a if k % 2 else -a, 1, t.tone(.1)) for k in range(8)]); t.add('h', slab(.24, 2.4, .3, .07), [(k * 2, 1.5, -.35) for k in range(4)])
t.add('l', slab(8, .5, .5, .12), [(4, .25, -.3), (4, 2.75, -.3)]); t.add('s', hexbolt(.08, .06), [(.25 + k * .5, y, .2) for k in range(16) for y in (.25, 2.75)]); t.add('l', plate(.8, .6, .12, .2, .04), [(k * 2, y, -.02) for k in range(4) for y in (.72, 2.28)])
t = Tile('drum', 8, 6); t.add('h', slab(8, 6, .02, .01), (4, 3, -.3)); t.add('h', rod(.16, 8, 'x', 12), [(4, y, -.3) for y in (.75, 1.05, 4.95, 5.25)]); t.add('f', rod(.24, 8, 'x', 14), [(4, .05, -.2), (4, 5.95, -.2)]); t.add('y', rod(.2, 8, 'x', 14), [(4, y, -.2) for y in (1.65, 4.25)]); t.add('f', slab(.16, 6, .16, .05), (0, 3, -.3))
t.add('f', plate(1.5, 1.9, .26, .25, .08), [(2, 2.95, -.28), (6, 2.95, -.28)]); t.add('g', slab(.34, 1.3, .06, .02), [(1.75, 2.95, -.02), (5.75, 2.95, -.02)]); t.add('s', slab(.5, .07, .1, .02), [(x, 2.45 + k * .25, 0) for x in (1.75, 5.75) for k in range(5)]); t.add('s', hexbolt(.11, .08), [(x, 2.95 + y, -.02) for x in (2.45, 6.45) for y in (-.6, 0, .6)])
t = Tile('drumlid', 4, 4); t.add('d', slab(4, 4, .02, .01), (2, 2, -.4)); t.add('h', disc(1.95, .2, .06, 40), (2, 2, -.35)); t.add('f', ring(2, 1.76, .4), (2, 2, -.35)); t.add('l', ring(1.2, 1.08, .1), (2, 2, -.16)); t.add('s', disc(.3, .2, .06, 18), (2.75, 1.5, -.16)); t.add('s', slab(.46, .1, .1, .03), (2.75, 1.5, .04, 35)); t.add('s', disc(.17, .16, .05, 16), (1.25, 2.55, -.16))
t = Tile('lockplate', 4, 4); t.add('d', slab(4, 4, .02, .01), (2, 2, -.4)); t.add('h', plate(3.8, 3.8, .3, .4, .1), (2, 2, -.35)); t.add('f', disc(1.45, .22, .08, 40), (2, 2, -.06)); t.add('g', ring(1.2, .98, .1), (2, 2, .14)); t.add('s', disc(.8, .22, .08, 28), (2, 2, .12)); t.add('d', slab(.26, .8, .04, .01), (2, 2, .33)); t.add('s', slab(.4, .8, .2, .06), [(2 + 1.5 * math.cos(math.radians(q)), 2 + 1.5 * math.sin(math.radians(q)), .05, q) for q in (45, 135, 225, 315)]); t.add('s', hexbolt(.15, .1), [(x, y, -.06) for x in (.42, 3.58) for y in (.42, 3.58)])
t = Tile('gateframe', 4, 4); t.add('d', slab(4, 4, .02, .01), (2, 2, -.4)); t.add('h', plate(1.9, 3.9, .3, .25, .08), [(1, 2, -.35), (3, 2, -.35)]); t.add('g', slab(.16, 3, .06, .02), [(1, 2, -.02), (3, 2, -.02)]); t.add('f', slab(.8, .22, .16, .05), [(x, .7 + k * .65, -.05) for x in (1, 3) for k in range(5)]); t.add('s', hexbolt(.09, .06), [(x, y, -.06) for x in (.3, 1.7, 2.3, 3.7) for y in (.3, 3.7)])
t = Tile('solar', 4, 4); t.add('f', slab(4, 4, .02, .01), (2, 2, -.1)); t.add('h', plate(.46, .46, .06, .08, .02), [(.25 + i * .5, .25 + j * .5, -.08, 0, 1, t.tone(.22)) for i in range(8) for j in range(8)]); t.add('s', slab(4, .03, .05, .01), [(2, .25 + k * .5, -.04) for k in range(8)]); t.add('f', slab(.1, 4, .14, .03), [(0, 2, -.08), (2, 2, -.08)]); t.add('f', slab(4, .1, .14, .03), [(2, 0, -.08), (2, 2, -.08)])
t = Tile('sludge'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.1))
for k in range(5): t.add('h', f'revolve({pts([(0, .1), (.7, .09), (1, .04), (1.15, 0), (0, -.05)])}, segs=22) | scale({f(t.r.uniform(.9, 1.5))},{f(t.r.uniform(.5, .8))},1)', t.spread(7, -.09, (.4, 1.1), .25))
t.add('g', dome(.3, .24), t.spread(44, -.06, (.25, 1), .15)); t.add('l', ring(.4, .33, .07), t.spread(26, -.06, (.4, 1.2), .15))

# ---- More builds of the commonest surfaces ---------------------------------------------------------------------------------------
def hexes(nx, ny, w=8, h=8):
    """Centres of a honeycomb that repeats over the tile, pointing up; nx across, ny (even) rows down."""
    return [((i + (j % 2) / 2) * w / nx, (j + .5) * h / ny) for j in range(ny) for i in range(nx)]
hexagon = lambda r, sx=1, sy=1: [(r * math.sin(a * math.pi / 3) * sx, -r * math.cos(a * math.pi / 3) * sy) for a in range(6)]
t = Tile('deckD'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.35))           # six-sided plates round sunk bolts
r = 8 / 4 / math.sqrt(3); sy = 8 / 4 / (1.5 * r)
for k, (x, y) in enumerate(hexes(4, 4)):
    t.add('h', block(inset(hexagon(r, 1, sy), .05), .3, .06), (x, y, -.3, 0, 1, t.tone(.12)))
    if k % 3 == 0: t.add('l', block(inset(hexagon(r * .68, 1, sy), .02), .08, .03), (x, y, 0, 0, 1, t.tone(.08)))
    elif k % 3 == 1: t.add('l', slab(1.1, .12, .07, .03), [(x, y + (m - 1.5) * .28, 0) for m in range(4)])
    else: t.add('f', ring(.42, .3, .07), (x, y)); t.add('s', hexbolt(.16, .1), (x, y))
    t.add('s', hexbolt(.07, .05), [(x + .82 * r * math.sin(a * math.pi / 3), y - .82 * r * math.cos(a * math.pi / 3) * sy, 0) for a in range(6)])
t = Tile('grateB'); t.add('g', slab(8, 8, .02, .01), (4, 4, -.9)); t.add('c', rod(.3, 8, 'y', 14), [(2.2, 4, -.75), (5.9, 4, -.75)])   # woven mesh in heavy frames
for a in (45, -45): t.add('h', rod(.07, 8 * math.sqrt(2) / 8, 'x', 8), [(i + .5, j + .5, -.14 + .05 * ((i + j) % 2) * (1 if a > 0 else -1), a) for i in range(8) for j in range(8)]); t.add('h', rod(.07, math.sqrt(2) / 1.0, 'x', 8), [(i, j, -.14, a) for i in range(8) for j in range(8)])
t.add('f', slab(8, .5, .4, .08), [(4, 0, -.3), (4, 4, -.3)]); t.add('f', slab(.5, 8, .4, .08), [(0, 4, -.3), (4, 4, -.3)]); t.add('s', hexbolt(.12, .08), [(x, y, .1) for x in (0, 1.3, 2.7, 4, 5.3, 6.7) for y in (0, 4)] + [(x, y, .1) for x in (0, 4) for y in (1.3, 2.7, 5.3, 6.7)])
t = Tile('ceilC'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.9))            # deep coffers, some lit
r = 8 / 3 / math.sqrt(3); sy = 8 / 2 / (1.5 * r)
for k, (x, y) in enumerate(hexes(3, 2)):
    out, mid = hexagon(r, 1, sy), inset(hexagon(r, 1, sy), .3)
    for a in range(6):
        (x0, y0), (x1, y1) = out[a], out[(a + 1) % 6]; t.add('h', slab(math.hypot(x1 - x0, y1 - y0) + .1, .34, .8, .1), (x + (x0 + x1) / 2, y + (y0 + y1) / 2, -.7, math.degrees(math.atan2(y1 - y0, x1 - x0))))
    t.add('f', block(inset(hexagon(r, 1, sy), .22), .2, .06), (x, y, -.85)); t.add('s', disc(.2, .25, .06, 16), [(x + px, y + py, 0) for px, py in out[:2]])
    if k % 3 == 0: t.add('m', disc(.9, .05, .02, 32), (x, y, -.66)); t.add('g', f'torus(.56,.075) | move(0,0,.08)', (x, y, -.6)); t.add('l', ring(.98, .86, .3), (x, y, -.66)); t.add('s', disc(.3, .2, .07, 24), (x, y, -.64)); t.add('s', slab(.1, .34, .2, .03), [(x + .56 * math.cos(math.radians(a)), y + .56 * math.sin(math.radians(a)), -.62, a + 90) for a in (30, 150, 270)])
    else: t.add('l', slab(1.5, .14, .12, .04), [(x, y + (m - 2) * .36, -.66) for m in range(5)])
t = bulkhead('wallLowerB', False, False); t.add('h', slab(8, 6, .1, .02), [(4, 3.1, -.35), (4, 10.4, -.35)])          # braced frames between heavy ribs
t.add('f', slab(.7, 13.6, .75, .2), [(0, 6.9, -.35), (4, 6.9, -.35)]); t.add('s', hexbolt(.12, .08), [(x, .6 + k * 1.05, .4) for x in (0, 4) for k in range(13) if k not in (5, 6)])
for x in (2, 6):
    for a in (57, -57): t.add('l', slab(6.6, .42, .26, .08), [(x, 10.3, -.22 + (.05 if a > 0 else 0), a)])
    t.add('f', disc(.55, .3, .08, 24), (x, 10.3, .02)); t.add('s', hexbolt(.22, .12), (x, 10.3, .3)); t.add('l', plate(2.8, 2.1, .16, .3, .06), [(x, 1.6, -.26, 0, 1, t.tone(.08)), (x, 4.3, -.26, 0, 1, t.tone(.08))]); t.add('s', slab(1.8, .1, .08, .03), [(x, 4 + k * .3, -.1) for k in range(3)])
t = Tile('rustB'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.4)); t.add('h', rod(.34, 8, 'y', 14) + ' | scale(1,1,.75)', [(.33 + k * 2 / 3, 4, -.3, 0, 1, t.tone(.1)) for k in range(12)])   # corrugated sheet under straps
t.add('f', slab(8, .7, .36, .1), [(4, 1, -.16), (4, 5, -.16)]); t.add('s', dome(.13, .7), [(.33 + k * 2 / 3, y, .2) for k in range(12) for y in (1, 5)]); t.add('r', plate(2.4, 1.9, .14, .15, .04), [(2.1, 3, .0, 4), (6.2, 6.9, .0, -3)]); t.add('s', dome(.1, .6), corners(2.1, 3, 1.02, .78, .13) + corners(6.2, 6.9, 1.02, .78, .13)); t.add('r', rod(.2, 8, 'y', 16), (4.9, 4, .28)); t.add('f', slab(.7, .3, .4, .08), [(4.9, y, .1) for y in (2.6, 6.6)])
t = Tile('techC'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.3)); r = 8 / 3 / math.sqrt(3); sy = 8 / 4 / (1.5 * r)           # six-sided tiles with lit joints
t.add('g', slab(.1, 1, .05, .02), [(x + 8 / 6, y, -.26) for k, (x, y) in enumerate(hexes(3, 4)) if k == 5])
for k, (x, y) in enumerate(hexes(3, 4)):
    t.add('h', block(inset(hexagon(r, 1, sy), .08), .28, .08, 2), (x, y, -.26, 0, 1, t.tone(.05)))
    if k % 4 == 0: t.add('f', disc(.7, .06, .02, 30), (x, y, .02)); t.add('l', ring(.7, .52, .12), (x, y, .02)); t.add('s', disc(.22, .16, .05, 18), (x, y, .04))
    elif k % 4 == 2: t.add('l', slab(1.3, .12, .08, .03), [(x, y + (m - 1) * .26, .02) for m in range(3)])
    elif k % 4 == 3: t.add('l', block(inset(hexagon(r * .6, 1, sy), .02), .08, .03), (x, y, .02))
t = cladding('wallUpperB'); t.add('h', plate(3.5, 4.9, .34, .4, .12), [(x, y, .05, 0, 1, t.tone(.08)) for x in (2.05, 5.95) for y in (2.95, 9.05)])          # boxes and ducts over the cladding
t.add('l', slab(2.5, .2, .12, .05), [(2.05, 1.6 + k * .42, .38) for k in range(7)] + [(5.95, 7.7 + k * .42, .38) for k in range(7)]); t.add('f', disc(1.05, .12, .04, 32), [(5.95, 2.9, .38), (2.05, 9.1, .38)])
for x, y in ((5.95, 2.9), (2.05, 9.1)): t.add('l', slab(1.75, .22, .1, .03) + ' | rot(24,0,0)', [(x, y, .5, a) for a in (0, 45, 90, 135)]); t.add('s', disc(.3, .2, .06, 18), (x, y, .5))
t = Tile('combB'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.6))            # brood tubes: long wax cells lying side by side
tubes, hoops, young = [], [], []
for k in range(8):
    for j in range(3):
        x, y = .5 + k, (j + (k % 2) / 2) * 8 / 3; tubes.append((x, y, -.3, t.r.uniform(-5, 5), 1, t.tone(.2))); hoops += [(x, y + v, -.3, 0, w) for v, w in ((-.8, .9), (-.28, 1.03), (.28, 1.03), (.8, .9))]
        if t.r.random() < .22: young.append((x, y, .06))
t.add('b', f'revolve({pts([(0, -1.3), (.3, -1.15), (.48, -.7), (.52, 0), (.48, .7), (.3, 1.15), (0, 1.3)])}, segs=14) | rot(90,0,0) | scale(1,1,.8)', tubes)
t.add('h', rod(.53, .14, 'y', 14) + ' | scale(1,1,.8)', hoops); t.add('g', dome(.26, .6), young)
t = Tile('voidB'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.8)); t.add('g', slab(.5, .5, .03, .01), [(x, y, -.74, 45, 2.2) for x, y in ((1.5, 2.5), (5.8, 5), (3.6, 7.2))])       # leaning blades of black glass
for k in range(11): w, L = t.r.uniform(.5, 1), t.r.uniform(2.4, 4.6); t.add('h' if k % 4 else 's', f'extrude2d({pts([(-w / 2, -L / 2), (w / 2, -L / 2 + w * .5), (w / 2, L / 2), (0, L / 2 + w * .7), (-w / 2, L / 2 - w * .3)])},0,.22) | bevel(top_rim,.08) | rot({f(t.r.uniform(-7, 7))},{f(t.r.uniform(-16, 16))},0)', [(t.r.uniform(0, 8), t.r.uniform(0, 8), t.r.uniform(-.7, -.1), t.r.uniform(-14, 14), 1, t.tone(.3)) for _ in range(4)])
t = Tile('icewallB'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.5)); t.add('f', rod(.36, 8, 'x', 18), [(4, y, -.1, 0, 1, t.tone(.1)) for y in (1, 2, 5, 6)]); t.add('f', rod(.45, .3, 'x', 18), [(x, y, -.1) for x in (1, 5) for y in (1, 2, 5, 6)]); t.add('h', slab(8, 1.3, .2, .08), [(4, 3.5, -.3), (4, 7.5, -.3)])     # frozen pipes
for k in range(3): t.add('l', f'revolve({pts([(0, .22), (.4, .19), (.75, .1), (1, .03), (1.15, 0), (0, -.05)])}, segs=18) | scale({f(t.r.uniform(.9, 1.4))},{f(t.r.uniform(.4, .7))},1)', [(t.r.uniform(0, 8), y + t.r.uniform(-.15, .15), .16, t.r.uniform(-10, 10), t.r.uniform(.5, 1), t.tone(.06)) for y in (.7, 1.75, 4.7, 5.75)])
for k in range(6): L = t.r.uniform(.5, 1.3); t.add('l', f'cone({f(t.r.uniform(.09, .18))},.015,{f(L)}) | rot(-90,0,0)', [(t.r.uniform(0, 8), y + L / 2, .1) for y in (2.2, 6.2) for _ in range(4)])
t = Tile('pillarB'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.5)); t.add('h', rod(.62, 8, 'y', 18) + ' | scale(1,1,.7)', [(.8 + k * 1.6, 4, -.4, 0, 1, t.tone(.06)) for k in range(5)]); t.add('f', slab(8, 1, .55, .16), [(4, 0, -.3), (4, 4, -.3)]); t.add('g', slab(.5, .16, .06, .02), [(k * 1.6 + .8, 4, .25) for k in range(5)]); t.add('s', hexbolt(.12, .08), [(k * 1.6, y, .25) for k in range(5) for y in (0, 4)]); t.add('c', rod(.12, 8, 'y', 12), [(k * 1.6, 4, -.15) for k in (1, 3)])
t = Tile('padB'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.4)); t.add('h', f'box(7.5,7.5,.3,z0=0) | cut(cyl(3.1,2))', (4, 4, -.35)); t.add('y', ring(3.1, 2.86, .42), (4, 4, -.35))          # a round turntable in a square frame
t.add('h', f'revolve({pts([(0, .24), (2.72, .24), (2.78, .18), (2.78, 0), (0, 0)])}, segs=56)', (4, 4, -.35, 0, 1, .06)); t.add('l', slab(1.7, .16, .08, .03), [(4 + math.cos(a * math.pi / 6) * 1.75, 4 + math.sin(a * math.pi / 6) * 1.75, -.11, a * 30) for a in range(12)]); t.add('f', disc(.75, .14, .05, 32), (4, 4, -.11)); t.add('s', disc(.3, .14, .05, 18), (4, 4, .02))
t.add('g', disc(.2, .1, .04, 18), [(x, y, -.05) for x in (.85, 7.15) for y in (.85, 7.15)]); t.add('f', ring(.36, .2, .12), [(x, y, -.05) for x in (.85, 7.15) for y in (.85, 7.15)]); t.add('y', slab(8, .3, .4, .1), (4, 0, -.2)); t.add('y', slab(.3, 8, .4, .1), (0, 4, -.2))
t = bulkhead('wallComputerB', True, False); t.add('f', plate(7.5, 6.2, .3, .35, .08), (4, 10.5, -.25))            # racks of drawers with running lights
for x in (1.35, 4, 6.65):
    t.add('d', slab(2.3, 5.7, .02, .01), (x, 10.5, .05))
    for k in range(9):
        y = 8 + k * .625; t.add('h', slab(2.2, .52, .2, .05), (x, y, .06, 0, 1, t.tone(.12))); t.add('s', slab(.5, .08, .1, .03), (x + .7, y, .26))
        if t.r.random() < .75: t.add('nnae'[t.r.randint(0, 3)], slab(.13, .13, .04, .01), [(x - .9 + i * .2, y, .25) for i in range(t.r.randint(1, 5))])
t = cladding('wallWindowsB'); t.add('f', plate(6.6, 4.4, .5, .9, .14), [(4, 3, -.1), (4, 9, -.1)]); t.add('d', plate(5.7, 3.5, .02, .75, .01), [(4, 3, .4), (4, 9, .4)]); t.add('k', plate(5.5, 3.3, .03, .7, .02), [(4, 3, .41), (4, 9, .41)]); t.add('f', slab(.16, 3.6, .14, .05), [(x, y, .4) for x in (2.6, 4, 5.4) for y in (3, 9)]); t.add('f', slab(5.8, .6, .2, .08), [(4, 4.4, .38), (4, 10.4, .38)])
t = bulkhead('wallDoorB', False, False)                                      # a round hatch in a square frame
t.add('h', f'box(7.8,13.4,.4,z0=0) | cut(cyl(3.1,3))', (4, 6.9, -.4)); t.add('f', ring(3.35, 2.95, .4), (4, 6.9, -.2)); t.add('l', disc(2.95, .16, .06, 48), (4, 6.9, -.38)); t.add('h', disc(2.2, .16, .07, 40), (4, 6.9, -.24))
for a in range(0, 180, 60): t.add('s', slab(5.2, .3, .18, .06), (4, 6.9, -.1, a + 30))
t.add('f', disc(.8, .34, .1, 28), (4, 6.9, -.08)); t.add('e', disc(.22, .1, .03, 14), (4, 6.9, .26)); t.add('s', hexbolt(.16, .1), [(4 + 3.15 * math.cos(a * math.pi / 8), 6.9 + 3.15 * math.sin(a * math.pi / 8), .2) for a in range(16)]); t.add('l', slab(5.6, .18, .1, .04), [(4, y, 0) for y in (.8, 1.15, 1.5, 12.3, 12.65, 13)]); t.add('a', slab(.5, .16, .06, .02), [(x, 2.6, 0) for x in (.9, 7.1)])
t = bulkhead('wallVentB')                                                    # a pair of fans behind guards
for y in (3.1, 10.4):
    t.add('f', plate(4.8, 4.8, .3, .6, .1), (4, y, .1)); t.add('d', disc(2, .02, .005, 40), (4, y, .4)); t.add('l', slab(1.6, .62, .06, .03) + ' | rot(28,0,0)', [(4 + 1.05 * math.cos(a * math.pi / 3 + .2), y + 1.05 * math.sin(a * math.pi / 3 + .2), .3, a * 60 + 11) for a in range(6)]); t.add('s', disc(.42, .3, .1, 22), (4, y, .4)); t.add('f', ring(2.1, 1.9, .5), (4, y, .38)); t.add('s', ring(1.35, 1.27, .08), (4, y, .72)); t.add('s', slab(4, .1, .08, .03), [(4, y, .72, a) for a in (45, 135)])
t = bulkhead('wallPipesB', True, True)                                       # ducts that bend across the wall
t.add('h', tube([(1.3, -.1, .55), (1.3, 3, .55), (1.6, 3.8, .55), (2.4, 4.2, .55), (5.4, 4.2, .55), (6.2, 4.6, .55), (6.5, 5.4, .55), (6.5, 13.8, .55)], .5), (0, 0)); t.add('c', tube([(2.5, -.1, .4), (2.5, 2, .4), (2.8, 2.6, .4), (3.4, 2.8, .4), (8.1, 2.8, .4)], .2), (0, 0)); t.add('c', tube([(-.1, 2.8, .4), (.3, 2.8, .4)], .2), (0, 0))
t.add('l', tube([(3, 13.8, .4), (3, 9.6, .4), (3.4, 8.9, .4), (4.2, 8.6, .4), (6, 8.6, .4)], .26), (0, 0)); t.add('s', rod(.6, .24, 'y', 22), [(1.3, 1.2, .55), (6.5, 7, .55), (6.5, 10.5, .55), (6.5, 13, .55)]); t.add('s', rod(.6, .24, 'x', 22), (4, 4.2, .55)); t.add('s', rod(.34, .2, 'y', 18), [(3, 11, .4), (3, 13, .4)]); t.add('f', slab(1.6, .3, .7, .08), [(1.3, 2.2, .04), (6.5, 8.9, .04), (6.5, 11.8, .04)])
t = cladding('wallSignB')                                                     # a transformer with fins and insulators
t.add('h', plate(5.4, 6.6, .5, .5, .12), (4, 4.6, .05)); t.add('f', slab(.2, 4.6, .5, .08), [(1.9 + k * .42, 5.2, .5) for k in range(11)]); t.add('s', disc(.3, .2, .05, 18), [(2.4 + k * 1.6, 2, .55) for k in range(3)]); t.add('l', disc(.2, .4, .05, 16), [(2.4 + k * 1.6, 2, .7) for k in range(3)]); t.add('c', tube([(0, 0, .75), (.15, -1.1, .7), (0, -2.2, .55)], .13), [(2.4 + k * 1.6, 2, .1) for k in range(3)]); t.add('a', slab(.6, .16, .06, .02), [(2.4 + k * 1.6, 2.72, .55) for k in range(3)])
t = Tile('deckE'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.4))              # basket weave of ribbed planks
for i in range(4):
    for j in range(4):
        a = 90 * ((i + j) % 2); t.add('h', slab(1.9, .56, .3, .08), [(1 + 2 * i + (0 if not a else k * .64), 1 + 2 * j + (k * .64 if not a else 0), -.35, a, 1, t.tone(.12)) for k in (-1, 0, 1)])
        if t.r.random() < .5: t.add('l', slab(1.5, .07, .06, .02), [(1 + 2 * i + (0 if not a else k * .64), 1 + 2 * j + (k * .64 if not a else 0), -.06, a) for k in (-1, 0, 1)])
t.add('s', hexbolt(.11, .08), [(2 * i, 2 * j, -.3) for i in range(4) for j in range(4)])
t = Tile('grateC'); t.add('g', slab(8, 8, .02, .01), (4, 4, -.9)); t.add('c', rod(.26, 8, 'x', 14), [(4, 2.5, -.7), (4, 6.1, -.7)])          # punched plate with round holes
t.add('h', 'box(1,1,.2,z0=0) | cut(cyl(.36,1))', [(i + .5, j + .5, -.25, 0, 1, t.tone(.04)) for i in range(8) for j in range(8)]); t.add('l', ring(.42, .35, .07), [(i + .5, j + .5, -.07) for i in range(8) for j in range(8)]); t.add('f', slab(8, .22, .2, .06), [(4, 0, -.1), (4, 4, -.1)]); t.add('f', slab(.22, 8, .2, .06), [(0, 4, -.1), (4, 4, -.1)])
t = Tile('ceilD'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.8)); t.add('h', slab(8, 2.6, .3, .1), [(4, 1.7, -.4), (4, 6.3, -.4)]); t.add('m', slab(7.4, 1, .04, .01), (4, 4, -.74)); t.add('g', rod(.09, 6.7, 'x', 14), (4, 4, -.56)); t.add('l', slab(.16, 1.2, .2, .05), [(.55, 4, -.66), (7.45, 4, -.66)])     # a long lit slot between beams
t.add('f', slab(.8, 8, .5, .14), [(0, 4, -.4)]); t.add('f', slab(.5, 8, .4, .1), (4, 4, -.36)); t.add('s', hexbolt(.13, .09), [(x, y, .05) for x in (0, 4) for y in (.7, 1.7, 2.7, 5.3, 6.3, 7.3)]); t.add('l', plate(2.5, 1.5, .1, .25, .04), [(2, 1.7, -.1), (6, 6.3, -.1)]); t.add('c', rod(.2, 8, 'x', 14), (4, 0, -.4))
for y0, x0 in ((1.7, 6), (6.3, 2)): t.add('l', slab(2.2, .14, .1, .03), [(x0, y0 + (m - 2) * .32, -.1) for m in range(5)])
t = Tile('crownC', 8, 4); t.add('d', slab(8, 4, .02, .01), (4, 2, -.5)); t.add('h', slab(8, .8, .5, .2), [(4, .4, -.4), (4, 3.6, -.4)]); t.add('h', rod(.5, 8, 'x', 20), (4, 2, -.25)); t.add('s', rod(.6, .34, 'x', 20), [(1, 2, -.25), (5, 2, -.25)]); t.add('g', slab(2.6, .1, .06, .02), [(3, 2, .22), (7, 2, .22)]); t.add('f', slab(.4, 2.6, .5, .12), [(1, 2, -.45), (5, 2, -.45)]); t.add('s', hexbolt(.09, .06), [(.5 + k, y, .1) for k in range(8) for y in (.4, 3.6)])
t = Tile('techD'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.3))              # wide panels lapped like scales, with a light under every other lip
for j in range(4):
    t.add('h', slab(3.9, 2.3, .22, .1) + ' | rot(-4,0,0)', [((i + (j % 2) / 2) * 4 + 2, j * 2 + 1, -.16, 0, 1, t.tone(.05)) for i in range(2)]); t.add('l', slab(1.4, .5, .08, .03), ((j % 2) * 4 + 2.2, j * 2 + .95, .1)); t.add('s', hexbolt(.08, .05), [((i + (j % 2) / 2) * 4 + 2 + s, j * 2 + .4, .06) for i in range(2) for s in (-1.7, 1.7)])
    if j == 1: t.add('g', slab(2.6, .1, .05, .02), (4, j * 2 + 1.86, .16))

# ---- More natural ground: each sector gets one build of its rock -------------------------------------------------------------
def chunk(r, w, h, t, b=.08):
    """A block of stone with every corner broken off differently."""
    c = [r.uniform(.12, .45) * min(w, h) for _ in range(8)]; x, y = w / 2, h / 2
    return block([(-x + c[0], -y), (x - c[1], -y), (x, -y + c[2]), (x, y - c[3]), (x - c[4], y), (-x + c[5], y), (-x, y - c[6]), (-x, -y + c[7])], t, b)
def ledges(name, thin, thick, out, stones=0):
    """Beds of rock lying on each other, some standing out and some worn back, broken by upright cracks."""
    t = Tile(name); t.add('d', slab(8, 8, .02, .01), (4, 4, -.9)); y, last = 0, 0
    while y < 8 - .01:
        h = t.r.uniform(thin, thick); h = 8 - y if 8 - y - h < thin else h; z = t.r.uniform(-out, 0)
        while abs(z - last) < out * .25: z = t.r.uniform(-out, 0)
        last = z; n = 12; up, low = [t.r.uniform(-.12, .12) for _ in range(n)], [t.r.uniform(-.12, .12) for _ in range(n)]; up.append(up[0]); low.append(low[0])
        t.add('h', f'extrude2d({pts([(8 * k / n, -.06 + up[k]) for k in range(n + 1)] + [(8 * k / n, h + .06 + low[k]) for k in range(n, -1, -1)])},0,.9)', (0, y, z - .9, 0, 1, t.tone(.22)))
        x = t.r.uniform(0, 3)                                      # blocks of the same bed that have slipped out of line
        while x < 8: w = t.r.uniform(.8, 2.6); t.add('h', chunk(t.r, w, h * t.r.uniform(.9, 1.15), .36, .14) + f' | rot({f(t.r.uniform(-7, 7))},{f(t.r.uniform(-7, 7))},0)', (x + w / 2, y + h / 2, z - .3 + t.r.uniform(-.02, .1), t.r.uniform(-7, 7), 1, t.tone(.22))); x += w * t.r.uniform(.8, 1.1) + t.r.uniform(0, 1.6)
        y += h
    for k in range(3 if stones else 0): t.add('r', rock(t.r, 7, .5), t.spread(stones, -.1, (.15, .5), .2))
    return t
def crags(name, big, small, deep=1.1):
    """A face of broken blocks: big lumps shouldering through smaller ones."""
    t = Tile(name); t.add('d', slab(8, 8, .02, .01), (4, 4, -deep))
    for k in range(big): t.add('h', rock(t.r, 6, .62) + f' | rot({f(t.r.uniform(-14, 14))},{f(t.r.uniform(-14, 14))},0)', t.spread(3, lambda x, y: t.r.uniform(-deep * 1.1, -deep * .8), (2.2, 3.6), .24))
    for k in range(small): t.add('hhr'[k % 3], rock(t.r, 7, .6) + f' | rot({f(t.r.uniform(-20, 20))},{f(t.r.uniform(-20, 20))},0)', t.spread(8, lambda x, y: t.r.uniform(-deep, -deep * .7), (.7, 1.7), .28))
    return t
ledges('sandbeds', .28, .95, .6)
ledges('cliffbeds', .5, 1.5, .75, 5)
crags('cliffcrag', 7, 5)
t = crags('basaltcrag', 8, 7); t.add('g', slab(1.1, .5, .02, .01), t.spread(4, -1.04, (.6, 1.1)))
t = Tile('pillowlava'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.62)); t.add('g', slab(1, .4, .02, .01), t.spread(5, -.58, (.5, 1)))                 # lava that froze in fat cushions
for k in range(9):
    a, b = t.r.uniform(.55, .95), t.r.uniform(.4, .7); t.add('h', f'revolve({pts([(0, -.1), (1, -.1), (1, .05), (.94, .3), (.78, .52), (.5, .68), (.2, .74), (0, .75)])}, segs=18) | scale({f(a)},{f(b)},.8)', t.spread(12, lambda x, y: t.r.uniform(-.62, -.3), (.8, 1.5), .22))
t = Tile('tafoni'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.75))                      # sandstone eaten into pits by the wind
for (x, y), p in cells(t.r, 46, 8, 8, 1, 1.25):
    if t.r.random() < .3: t.add('h', block(inset(p, -.04), .62, .16, 2), (x, y, -.62 + t.r.uniform(-.06, .02), 0, 1, t.tone(.16))); continue
    t.add('d', block(inset(p, .02), .2, .1), (x, y, t.r.uniform(-.8, -.55), 0, 1, t.tone(.2)))
    for a, b in zip(p, p[1:] + p[:1]): L = math.hypot(b[0] - a[0], b[1] - a[1]); t.add('h', slab(math.ceil(L * 5) / 5 + .1, t.r.choice((.18, .25, .32)), .62, .12), (x + (a[0] + b[0]) / 2, y + (a[1] + b[1]) / 2, -.62, math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])), 1, t.tone(.1)))
t = Tile('flutes'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.7))                       # ice running down in ribs, with crevasses and icicles
for k in range(17):
    n = 9; xs = [t.r.uniform(-.2, .2) for _ in range(n)]; xs.append(xs[0]); r = t.r.uniform(.24, .55)
    t.add('h', tube([(a, 8 * j / n, 0) for j, a in enumerate(xs)], r), (k * .47, 0, t.r.uniform(-.75, -.3), 0, 1, t.tone(.12)))
for k in range(7): L = t.r.uniform(.8, 2.2); t.add('r', f'cone({f(t.r.uniform(.14, .28))},.02,{f(L)}) | rot(-90,0,0)', [(t.r.uniform(0, 8), t.r.uniform(0, 8), t.r.uniform(-.1, .12), t.r.uniform(-5, 5), 1, t.tone(.1)) for _ in range(4)])
t = Tile('serac'); t.add('d', slab(8, 8, .02, .01), (4, 4, -1.2))                       # ice broken into leaning blocks
for k in range(13): w, h = t.r.uniform(1.1, 2.4), t.r.uniform(1.4, 3); t.add('h', block([(-w / 2, -h / 2 + w * .2), (w * .1, -h / 2), (w / 2, -h / 2 + w * .3), (w / 2, h / 2 - w * .2), (-w * .1, h / 2), (-w / 2, h / 2 - w * .25)], .9, .14) + f' | rot({f(t.r.uniform(-13, 13))},{f(t.r.uniform(-16, 16))},0)', [(*q[:3], t.r.uniform(-35, 35), q[4], q[5]) for q in t.spread(4, lambda x, y: t.r.uniform(-1.3, -.75), (.8, 1.15), .14)])
for k in range(3): t.add('r', rock(t.r, 6, .5), t.spread(9, lambda x, y: t.r.uniform(-.7, -.4), (.15, .5), .12))
t = Tile('carapace'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.6))                     # shell plates lapped like a beetle's back, with glands between
shell = lambda w, h: 'loft([' + ','.join(f'({f(z)},{pts([(w / 2 * k * math.sin(a) * (1 if math.cos(a) > -.2 else .8), h / 2 * k * -math.cos(a)) for a in [i * math.pi / 8 for i in range(16)]])})' for z, k in ((0, 1), (.12, .98), (.26, .84), (.36, .6), (.4, .3))) + '])'
for j in range(6):
    for i in range(4): t.add('h' if (i + j) % 3 else 'b', shell(2.5, 2.3) + ' | rot(-13,0,0)', ((i + (j % 2) / 2) * 2 + t.r.uniform(-.1, .1), (5 - j) * 8 / 6 + .6, -.36, t.r.uniform(-6, 6), t.r.uniform(.92, 1.06), t.tone(.2)))
t.add('b', tube([(0, -.8, 0), (.05, -.2, .1), (0, .5, 0)], .1), [((i + (j % 2) / 2) * 2, j * 8 / 6 + .5, .08, t.r.uniform(-8, 8)) for j in range(6) for i in range(4)]); t.add('g', dome(.16, .8), t.spread(8, -.02, (.5, 1.2), .1))
t = Tile('boulderfield'); t.add('h', slab(8, 8, .02, .01), (4, 4, -.02))               # thrown-out blocks round a worn crater
for x, y, r in ((5.4, 5.2, 1.35), (1.4, 1.6, .5), (2, 6.4, .35), (6.9, 1.4, .28)): crater(t, x, y, r)
for k in range(6): t.add('r', rock(t.r, 8, .55), t.spread(4, -.08, (.4, 1.05), .2))
for k in range(5): t.add('r', rock(t.r, 7, .45), t.spread(26, -.03, (.06, .28), .22))
t = Tile('ropelava'); t.add('r', slab(8, 8, .02, .01), (4, 4, -.5)); t.add('g', slab(.9, .3, .02, .01), t.spread(6, -.44, (.5, 1.1)))   # lava that set in ropes, pushed into folds
for k in range(15):
    x, y, a = t.r.uniform(0, 8), t.r.uniform(0, 8), t.r.uniform(-50, 50)
    for j in range(7, 0, -1): r = j * .27; t.add('h', tube([(r * 1.5 * math.sin(q) , r * .9 * math.cos(q) + j * .16, 0) for q in [m * math.pi / 9 * .78 for m in range(-9, 10)]], .19), (x, y, -.5 + (7 - j) * .025 + k * .022, a, 1, t.tone(.14)))
t.add('h', rock(t.r, 8, .4), t.spread(7, -.35, (.5, 1.1), .15))
for k in range(4): t.add('g', tube(wander(t.r, 0, 0, t.r.uniform(0, 6.28), 9, .34, .7), .07), (t.r.uniform(0, 8), t.r.uniform(0, 8), -.02))
t = Tile('brokenice'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.34))                   # plates pushed over each other, with rubble along the break
for (x, y), p in cells(t.r, 20, 8, 8, 0): t.add('h', block(inset(p, t.r.choice((-.12, -.06, .01, .03))), .2, .05) + f' | rot({f(t.r.uniform(-3.4, 3.4))},{f(t.r.uniform(-3.4, 3.4))},0)', (x, y, t.r.uniform(-.3, -.06), 0, 1, t.tone(.1)))
path = across(t.r, 3.4, 8, 9, 1.1)
for k in range(4): t.add('r', rock(t.r, 6, .6), [(x + t.r.uniform(-.6, .6), y + t.r.uniform(-.4, .4), -.12, t.r.uniform(0, 360), t.r.uniform(.2, .75), t.tone(.12)) for x, y, _ in path[:-1]])
t = Tile('playa'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.2))                        # dried mud, its plates curling at the rims, half under sand
for (x, y), p in cells(t.r, 48, 8, 8, 1): t.add('h', f'loft([(0,{pts(p)}),(.16,{pts(inset(p, .03))}),(.14,{pts(inset(p, .14))})])', (x, y, t.r.uniform(-.17, -.12), 0, 1, t.tone(.08)))
t.add('l', f'revolve({pts([(0, .2), (.5, .17), (.9, .09), (1.25, 0), (0, -.1)])}, segs=22) | scale(1.6,.8,1)', [(*q[:2], t.r.uniform(-.1, -.04), t.r.uniform(-14, 14), q[4], q[5]) for q in t.spread(13, -.1, (.7, 1.8), .05)])
for k in range(3): t.add('r', rock(t.r, 7, .45), t.spread(5, -.05, (.08, .3), .2))
t = Tile('membrane'); t.add('b', slab(8, 8, .02, .01), (4, 4, -.2))                     # stretched skin over the hive floor: blisters and veins
for k in range(4): t.add('b', dome(.8, t.r.uniform(.25, .4)) + f' | scale({f(t.r.uniform(.8, 1.3))},1,1)', t.spread(5, -.2, (.5, 1.3), .2))
for (x, y), p in cells(t.r, 22, 8, 8, 1):
    for a, b in zip(p, p[1:] + p[:1]):
        if a[0] + b[0] > 0 or (abs(a[0] + b[0]) < 1e-6 and a[1] > 0): L = math.hypot(b[0] - a[0], b[1] - a[1]); t.add('h', rod(t.r.choice((.08, .12, .16)), math.ceil(L * 5) / 5, 'x', 10), (x + (a[0] + b[0]) / 2, y + (a[1] + b[1]) / 2, -.12, math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])), 1, t.tone(.15)))
t.add('g', dome(.2, .8), t.spread(6, -.12, (.6, 1.1), .1)); t.add('h', 'torus(.24,.08)', [(p[0], p[1], -.06) for p in t.pieces[-1][2]])
t = Tile('voidscales'); t.add('g', slab(8, 8, .02, .01), (4, 4, -.4))                   # black blades laid in fans
for k, (x, y) in enumerate(hexes(4, 4)):
    for a in range(3): t.add('h' if (k + a) % 4 else 'l', block(inset(hexagon(1.155, 1, 1.155 if not a else 1), .015 + a * .02), .2, .07) + f' | rot({f(t.r.choice((-5, -2, 4)))},{f(t.r.choice((-5, 1, 5)))},0)', (x, y, -.36 + a * .07, a * 20, 1 - a * .26, t.tone(.22)))

# ---- Small things: 4 units wide ----------------------------------------------------------------------------------------------
t = Tile('hullskin', 4, 4); t.add('d', slab(4, 4, .02, .01), (2, 2, -.3)); t.add('g', slab(4, .07, .04, .01), [(2, 0, -.27), (2, 2, -.27), (0, 2, -.27, 90), (2, 2, -.27, 90)])               # armour on the swarm's craft, lit from under its joints
for k, (x, y) in enumerate(((1, 1), (3, 1), (1, 3), (3, 3))):
    t.add('h', plate(1.9, 1.9, .28, .16, .09), (x, y, -.26, 0, 1, t.tone(.12))); t.add('s', hexbolt(.07, .05), corners(x, y, .74, .74, .02))
    if k in (0, 3): t.add('l', plate(1.25, .95, .1, .22, .04), (x, y - .12, .02, 0, 1, t.tone(.1))); t.add('d', slab(.9, .07, .03, .01), [(x, y + .52 + m * .13, .02) for m in range(2)])
    elif k == 1: t.add('d', slab(1.2, 1.1, .02, .01), (x, y, .02)); t.add('l', slab(1.2, .14, .1, .03) + ' | rot(24,0,0)', [(x, y + (m - 2) * .23, .05) for m in range(5)])
    else: t.add('l', ring(.55, .42, .09), (x, y, .02)); t.add('d', disc(.42, .03, .01, 24), (x, y, .02)); t.add('s', dome(.24, .6), (x, y, .03))
t = Tile('medkit', 4, 4); t.add('d', slab(4, 4, .02, .01), (2, 2, -.3)); t.add('h', plate(3.8, 3.8, .3, .5, .1), (2, 2, -.28))         # a cross of light let into a case
t.add('f', slab(3.1, 1.15, .16, .06), [(2, 2, .0), (2, 2, .0, 90)]); t.add('g', slab(2.8, .76, .1, .04), [(2, 2, .12), (2, 2, .12, 90)]); t.add('s', hexbolt(.13, .08), corners(2, 2, 1.45, 1.45, .02)); t.add('l', slab(.7, .1, .07, .03), [(2 + a * 1.2, 2 + b * 1.02, .02) for a in (-1, 1) for b in (-1, 1)])
t = Tile('armscase', 4, 4); t.add('d', slab(4, 4, .02, .01), (2, 2, -.3)); t.add('h', plate(3.8, 3.8, .3, .5, .1), (2, 2, -.28))       # raised arrows of light on a case
legs = lambda y, z: [(2 + a * .4, y, z, a * 35) for a in (-1, 1)]
for m in range(3): t.add('f', slab(1.12, .5, .12, .04), legs(1.2 + m * .85, .02)); t.add('g', slab(.98, .24, .1, .03), legs(1.2 + m * .85, .1))
t.add('s', hexbolt(.13, .08), corners(2, 2, 1.45, 1.45, .02)); t.add('f', slab(.24, 2.2, .14, .05), [(.62, 2, .02), (3.38, 2, .02)])
t = Tile('forged', 2, 2); t.add('h', slab(2, 2, .02, .01), (1, 1, 0))                   # hammered chain steel
for k in range(4): t.add('h', rock(t.r, 8, .16), t.spread(6, -.06, (.4, .8), .2))
t = Tile('swell'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.16))                       # short crossing waves
for k in range(13):
    s = [(x, y + .22 * math.sin(x / 8 * 2 * math.pi + k * .5), 0) for x, y, _ in across(t.r, k * 8 / 13 + .3, 8, 9, .16)]
    t.add('h', tube(s, .36) + ' | scale(1,1,.4)', (0, 0, -.12 + t.r.uniform(-.03, .03), 0, 1, t.tone(.2)))
for k in range(6): L = t.r.uniform(.7, 1.9); t.add('l', tube([(-L, .12, 0), (-L * .4, -.03, .03), (L * .3, -.05, .03), (L, .1, 0)], .1) + ' | scale(1,1,.5)', [(q[0], q[1], .03, t.r.uniform(-22, 22), q[4], q[5]) for q in t.spread(4, 0, (.5, 1), .2)])

# ---- Leaves and flowers ------------------------------------------------------------------------------------------------------
leaf = lambda l, w, up: f'loft([(0,{pts([(0, -w * .12), (l * .3, -w * .5), (l * .65, -w * .38), (l, 0), (l * .65, w * .38), (l * .3, w * .5), (0, w * .12)])}),(.035,{pts([(l * .06, -w * .04), (l * .32, -w * .3), (l * .62, -w * .2), (l * .86, 0), (l * .62, w * .2), (l * .32, w * .3), (l * .06, w * .04)])})]) | rot(0,{f(-up)},0)'
t = Tile('ivy'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.02))                         # stems under a mat of pointed leaves
stems = [wander(t.r, t.r.uniform(0, 8), t.r.uniform(0, 8), t.r.uniform(0, 6.28), 14, .36, .45) for _ in range(14)]
for s in stems: t.add('b', tube([(x - s[0][0], y - s[0][1], 0) for x, y, _ in s], t.r.uniform(.035, .075)), (s[0][0], s[0][1], .04, 0, 1, t.tone(.2)))
spots = [(x + t.r.uniform(-.3, .3), y + t.r.uniform(-.3, .3)) for s in stems for x, y, _ in s[1:] for _ in range(3)]; t.r.shuffle(spots)
for k in range(6): t.add('h' if k < 4 else 'l', leaf(t.r.uniform(.42, .66), t.r.uniform(.34, .5), t.r.uniform(-8, 22)), [(x, y, t.r.uniform(.06, .24), t.r.uniform(0, 360), t.r.uniform(.6, 1.15), t.tone(.28)) for x, y in spots[k::6]])
t = Tile('meadow'); t.add('d', slab(8, 8, .02, .01), (4, 4, -.02))                      # grass, clover and a few small flowers
for k in range(6): t.add('h' if k < 4 else 'l', blade(t.r.uniform(.5, 1), t.r.uniform(.035, .06), t.r.uniform(14, 34)), t.spread(190, lambda x, y: t.r.uniform(-.05, .1), (.6, 1.1), .3))
beds = t.spread(5, 0, (1, 1)); clover = [(b[0] + t.r.gauss(0, .55), b[1] + t.r.gauss(0, .45)) for b in beds for _ in range(34)]
for a in range(3): t.add('c', leaf(.2, .2, 12), [(x, y, .12 + .04 * (i % 4), (i * 47) % 360 + a * 120, .8 + (i % 5) * .1, ((i * 7) % 9 - 4) * .05) for i, (x, y) in enumerate(clover)])
for m in ('w', 'y'):
    heads = [(b[0] + t.r.gauss(0, .8), b[1] + t.r.gauss(0, .7), t.r.uniform(0, 72), t.r.uniform(.8, 1.25)) for b in beds for _ in range(3 if m == 'w' else 2)]
    for a in range(5): t.add(m, leaf(.17, .13, 14), [(x, y, .34, q + a * 72, s, t.tone(.08)) for x, y, q, s in heads])
    t.add('y', dome(.05, .8), [(x, y, .36, 0, s) for x, y, q, s in heads])
