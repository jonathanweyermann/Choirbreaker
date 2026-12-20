"""Landmarks for the open ground: what stands on the moons, deserts, seas and lava plains.

Written like structures.py, with one unit to ten of the level's, y up. Most stand on y = 0; the few that hold an objective
(pylon, smelter, beacon, choirspire) are set about the top of what it stands on, and run well below it so they can be sunk
into uneven ground. What stands close to an objective is kept thin, or open on several sides, so that shots get through.
"""
from math import atan2, cos, degrees, hypot, radians, sin
from craft import f, P, body, box, rod, ball, hose, both
from structures import plate, ellipse, sickle, curl, smooth, horns, lattice

def rnd(*k):
    """The same scrambled number from 0 to 1 every time."""
    v = sin(sum((i + 1) * 12.9898 * x for i, x in enumerate(k)) + 4.137) * 43758.5453
    return v % 1
def up(e): return e + ' | rot(-90,0,0)'
def around(e, a): return f'{e} | rot(0,{f(a)},0)'
def cyls(secs, n=12):
    """A round upright piece through sections (y, r)."""
    return up('loft([' + ','.join(f'({f(y)},{ellipse(r, r, n)})' for y, r in secs) + f'], segs={n})')
def crag(secs, seed=0, n=11, rough=.2):
    """Weathered rock: an upright stack of rough outlines (y, x, z, r). Bulges run up its whole height; each layer frets a little more."""
    rows = []
    for j, (y, x, z, r) in enumerate(secs):
        pts = []
        for k in range(n):
            a = 6.2832 * k / n; q = r * (1 + rough * (rnd(seed, k) * 2 - 1) + rough * .55 * (rnd(seed, k, j + 7) * 2 - 1))
            pts.append(P(x + q * cos(a), -z + q * sin(a)))
        rows.append(f'({f(y)},[{",".join(pts)}])')
    return up(f'loft([{",".join(rows)}], segs={n})')
def shard(h, r, lean, a, at=(0, 0, 0), seed=0, n=5):
    """One blade of ice or crystal, leaning `lean` degrees out towards `a`."""
    ring = lambda q: '[' + ','.join(P(q * (1 + .35 * rnd(seed, k)) * cos(6.2832 * k / n), q * (.62 + .3 * rnd(seed, k + 9)) * sin(6.2832 * k / n)) for k in range(n)) + ']'
    return up(f'loft([({f(-h * .12)},{ring(r * .8)}),({f(h * .3)},{ring(r)}),({f(h * .74)},{ring(r * .74)}),({f(h)},{ring(r * .06)})], segs={n})') + f' | rot(0,{f(seed * 47 % 360)},0) | rot({f(lean)},0,0) | rot(0,{f(a)},0) | move{P(*at)}'
def dish(parts, name, r, depth, tail, n=18, feed=True):
    """A radio dish facing +z from its own middle, ribbed behind, its feed on three legs."""
    cup = [(-.12 * r, .12), (0, .34), (depth * .3, .62), (depth * .66, .86), (depth, 1)]
    outer = ','.join(f'({f(z)},{ellipse(r * q, r * q, n)})' for z, q in cup); inner = ','.join(f'({f(z + r * .07)},{ellipse(r * q * .92, r * q * .92, n)})' for z, q in cup[1:])
    parts[f'h_{name}'] = f'loft([{outer}], segs={n}) | cut(loft([{inner}], segs={n}) | rot(0,0,5))' + tail
    for k in range(6): parts[f't_{name}rib{k}'] = hose([(0, r * .3, -r * .05), (0, r * .66, depth * .28), (0, r * 1.0, depth * .96)], r * .035) + f' | rot(0,0,{k * 60})' + tail
    if feed:
        for k in range(3): parts[f't_{name}leg{k}'] = hose([(0, r * .72, depth * .8), (0, r * .06, depth + r * .55)], r * .025) + f' | rot(0,0,{k * 120 + 30})' + tail
        parts[f'h_{name}feed'] = f'cone({f(r * .1)},{f(r * .05)},{f(r * .22)},segs=8) | move(0,0,{f(depth + r * .58)})' + tail
        parts[f'g_{name}feed'] = ball(r * .06, r * .06, r * .06, (0, 0, depth + r * .44), 6) + tail

# ---- Rock and ice ---------------------------------------------------------------------------------------------------------------------
def rockarch():
    """A natural arch eleven units across and eight high, heavy on one side and worn thin on the other."""
    parts, path = {}, smooth([(-6.0, -2.2), (-5.5, 1.2), (-4.9, 4.2), (-3.0, 6.1), (-.2, 6.6), (2.6, 6.2), (4.3, 4.4), (4.7, 1.6), (5.2, -2.2)], 2); n = len(path) - 2
    for k in range(n + 1):
        (x, y), (x1, y1) = path[k], path[k + 1]; l = hypot(x1 - x, y1 - y); q = k / n; r = .62 + 1.75 * max(0, 1 - q * 1.45) ** 1.1 + .75 * max(0, q - .62) ** 1.2 * 2.2 + .22 * (rnd(k, 5) - .5)
        bed = crag([(-.35, 0, 0, r * .86), (l * .2, 0, 0, r * 1.1), (l * .55, 0, 0, r * (.88 + .24 * rnd(k))), (l + .3, 0, 0, r * .84)], 3 + k, 9, .26)
        parts[f'h_bed{k}'] = bed + f' | scale(1,1,1.2) | rot(0,0,{f(degrees(atan2(y1 - y, x1 - x)) - 90)}) | move{P(x, y, 0)}'
    # Flat beds still lying along the crest, and what has come down round the feet.
    for k, (x, y, r, h) in enumerate([(-3.4, 6.6, 1.9, .7), (-1.6, 7.2, 1.3, .5), (1.4, 6.8, 1.0, .4)]): parts[f'h_cap{k}'] = crag([(0, 0, 0, r * .8), (h * .4, 0, 0, r), (h, 0, 0, r * .75)], 60 + k, 9, .24) + f' | move{P(x, y, 0)}'
    for k, (x, z, r, h) in enumerate([(-8.2, .9, 1.5, 1.9), (-4.4, -2.0, 1.1, 1.2), (-6.9, -1.8, .9, 3.0), (6.6, -.8, 1.3, 1.5), (4.0, 1.5, .8, .8), (7.4, 1.2, .7, 2.6)]):
        parts[f'h_fall{k}'] = crag([(-1.4, 0, 0, r * 1.25), (h * .3, 0, 0, r), (h * .75, .05, 0, r * .84), (h, .1, 0, r * .45)], 20 + k, 8, .24) + f' | move{P(x, 0, z)}'
    return parts

def butte():
    """A table of layered rock five units high with a slope of its own rubble, and a pinnacle that has parted from it."""
    parts = dict(h_table=crag([(-2.0, 0, 0, 4.4), (0, 0, 0, 3.6), (.9, 0, 0, 2.7), (1.1, 0, 0, 2.3), (2.1, .05, 0, 2.15), (2.25, .05, 0, 2.4), (3.3, .1, .05, 2.1), (3.45, .1, .05, 2.3), (4.5, .1, .1, 2.05), (4.65, .1, .1, 2.2), (5.1, .1, .1, 1.9)], 71, 15, .2))
    parts['h_pin'] = crag([(-2.0, 0, 0, 1.5), (.2, 0, 0, 1.0), (1.2, .05, 0, .62), (2.4, .05, 0, .68), (2.55, .05, 0, .84), (3.6, .1, 0, .58), (4.3, .1, 0, .3)], 72, 9, .22) + ' | move(3.5,0,.8)'
    for k, (x, z, r, h) in enumerate([(-3.4, 1.6, .7, .9), (-2.2, -3.1, .9, 1.1), (1.6, -3.4, .6, .7), (2.0, 3.0, .8, .9), (4.6, -.9, .5, .6)]): parts[f'h_fall{k}'] = crag([(-1.6, 0, 0, r * 1.3), (h * .4, 0, 0, r), (h, .08, 0, r * .6)], 80 + k, 7, .26) + f' | move{P(x, 0, z)}'
    return parts

def seastack():
    """A pillar of rock undercut by the sea, four units high, with a lesser one leaning on it."""
    parts = dict(h_stack=crag([(-2.6, 0, 0, 1.5), (-.5, 0, 0, 1.12), (.1, 0, 0, .74), (.8, .05, 0, .82), (1.1, .05, 0, 1.0), (1.9, .1, .05, .86), (2.2, .1, .05, 1.06), (3.0, .05, .1, .92), (3.25, .05, .1, 1.12), (3.8, .1, .1, .98), (4.15, .1, .1, .6)], 5, 13, .2))
    parts['h_second'] = crag([(-2.6, 0, 0, .9), (.2, 0, 0, .5), (1.0, -.06, 0, .56), (1.2, -.06, 0, .68), (2.0, -.2, .1, .5), (2.5, -.26, .1, .26)], 9, 9, .24) + ' | move(1.5,0,.4)'
    for k, (x, z, r, h) in enumerate([(-1.5, .8, .6, .5), (-.9, -1.4, .5, .35), (1.3, -1.2, .7, .7), (.3, 1.7, .5, .3)]):
        parts[f'h_fall{k}'] = crag([(-2, 0, 0, r * 1.4), (0, 0, 0, r), (h, 0, 0, r * .6)], 30 + k, 7, .25) + f' | move{P(x, 0, z)}'
    return parts

def hoodoos():
    """Three balanced rocks on worn necks, the tallest five units."""
    parts = {}
    for k, (x, z, s, lean) in enumerate([(0, 0, 1, 2), (1.9, .9, .72, -5), (-1.2, 1.6, .52, 4)]):
        tail = f' | scale({s},{s},{s}) | rot(0,0,{lean}) | move{P(x, 0, z)}'
        parts[f'h_neck{k}'] = crag([(-1.4, 0, 0, 1.2), (0, 0, 0, .95), (.5, 0, 0, .62), (1.3, .03, 0, .5), (1.6, .03, 0, .62), (2.4, .05, 0, .44), (3.3, .05, 0, .4)], 40 + k, 10, .16) + tail
        parts[f'h_cap{k}'] = crag([(3.1, 0, 0, .5), (3.4, 0, 0, 1.12), (3.8, .05, 0, 1.3), (4.1, .05, 0, 1.1), (4.3, .1, 0, 1.18), (4.9, .1, 0, .5)], 50 + k, 10, .18) + tail
    return parts

def iceblades():
    """Great blades thrown up by the ice, the tallest seven units, with light caught in the cracks between them."""
    parts = {}
    for k, (h, r, lean, a, x, z) in enumerate([(7.2, .95, 6, 20, 0, 0), (5.4, .75, 19, 130, .7, -.5), (4.6, .7, 24, 250, -.9, -.3), (3.8, .6, 33, 60, .9, .7), (3.2, .6, 40, 320, -.7, .9), (2.5, .5, 48, 180, .1, -1.2), (2.2, .42, 55, 95, 1.7, .1), (1.9, .4, 52, 285, -1.9, .2)]):
        parts[f'h_blade{k}'] = shard(h, r, lean, a, (x, -.2, z), k + 1)
    for k, (h, a, x, z) in enumerate([(2.6, 70, .5, .2), (2.2, 190, -.3, -.6), (1.7, 300, -.6, .5)]): parts[f'g_vein{k}'] = shard(h, .2, 16, a, (x, 0, z), k + 30, 4)
    return parts

def dunebones():
    """What the sand has given back of some huge thing: a cage of ribs four units high, fourteen long, and its skull."""
    parts = {}
    for k in range(10):
        z, s = -5.6 + k * 1.22, sin(3.1416 * (k + 1.6) / 12.2)
        for side in (1, -1):
            if (k, side) in ((2, -1), (7, 1), (8, 1)): pts = [(3.2, -.9), (3.5, .6), (3.2, 1.5)]
            elif (k, side) == (4, 1): pts = [(3.2, -.9), (3.6, 1.0), (3.1, 2.5)]
            else: pts = [(3.1, -.9), (3.6, 1.1), (2.8, 3.1), (1.2, 4.2), (.35, 4.3)]
            horns(parts, f'h_rib{k}{"rl"[side < 0]}', [(side * x * s, y * (.35 + .65 * s) if y > 0 else y, z + (y * .16 if y > 0 else 0)) for x, y in pts], .3, .1, 6, 2)
    for k in range(17):
        z = -8.6 + k * .98; y = -.3 + .2 * sin(k * .9); s = .7 + .3 * sin(3.1416 * (k + 2) / 20)
        parts[f'h_vert{k}'] = f'box({f(.9 * s)},{f(.7 * s)},.72) | bevel(all,.16) | rot({f(8 * sin(k * 2.1))},0,{f(14 * sin(k * 1.7))}) | move{P(.2 * sin(k * .6), y, z)}'
        if k % 2 == 0: parts[f'h_spine{k}'] = f'cone({f(.26 * s)},.05,{f(1.3 * s)},segs=5) | rot(-90,0,0) | rot(-24,0,{f(9 * sin(k))}) | move{P(.2 * sin(k * .6), y + .8 * s, z)}'
    skull = ' | rot(16,24,8) | move(.6,.5,9.6)'
    parts['h_skull'] = body((-1.5, 0, .5, .9, .7), (-.4, 0, .6, 1.5, 1.05), (.9, 0, .3, 1.3, .85), (2.2, 0, -.05, .75, .5), (3.3, 0, -.3, .4, .28), n=10) + ' | cut(sphere(1,segs=10) | scale(.5,.42,.62), at=[(1.15,.55,.7),(-1.15,.55,.7)]) | cut(box(.16,.5,1.2), at=[(.3,.2,2.6),(-.3,.2,2.6)])' + skull
    for side in (1, -1): horns(parts, f'h_horn{"rl"[side < 0]}', [(side * 1.1, 1.0, -.6), (side * 2.4, 1.6, -1.6), (side * 3.2, 2.6, -1.2), (side * 3.1, 3.4, 0)], .34, .05, 6, 3, skull)
    horns(parts, 'h_jaw', [(-1.0, -.7, -.4), (-.6, -.95, 1.6), (0, -.9, 3.0)], .26, .12, 5, 2, skull)
    return parts

# ---- Things that hold an objective ----------------------------------------------------------------------------------------------------
def pylon():
    """Three grown legs twisted together, opening at the top into claws round whatever is set there (its stand is at y = 0)."""
    parts = {}
    for k in range(3):
        def at(y, r, k=k): a = radians(k * 120 + y * 26); return (r * cos(a), y, r * sin(a))
        horns(parts, f'h_leg{k}', [at(-6.4, 1.5), at(-4.2, .78), at(-2.4, .42), at(-1.1, .4), at(-.3, .52)], .42, .24, 6, 2)
        horns(parts, f'h_claw{k}', [at(-.4, .5), at(.1, .95), at(.7, 1.12), at(1.4, .8)], .2, .03, 5, 2)
        parts[f'g_seam{k}'] = hose([at(-3.3, .78), at(-1.6, .62), at(-.5, .66)], .05) + ' | rot(0,60,0)'
    for k, (y, r) in enumerate([(-3.4, .72), (-1.7, .6)]): parts[f't_ring{k}'] = f'torus({r},.12,segs=14) | rot(90,0,0) | move(0,{y},0)'
    parts['h_stand'] = cyls([(-.7, .25), (-.3, .58), (-.06, .62), (0, .5)], 10)
    return parts

def smelter():
    """A furnace house: flared walls in ribs, burning slits, two stacks behind, and a round head whose top is y = 0."""
    parts = dict(h_head=cyls([(-.95, 1.12), (-.7, .98), (-.2, .92), (0, .78)], 14))
    sq = lambda x, z, c: '[' + ','.join(P(a, b) for a, b in [(x, c - z), (x, z - c), (x - c, z), (c - x, z), (-x, z - c), (-x, c - z), (c - x, -z), (x - c, -z)]) + ']'
    parts['h_body'] = up(f'loft([(-5.6,{sq(2.0, 1.6, .5)}),(-3.2,{sq(1.8, 1.4, .5)}),(-1.5,{sq(1.35, 1.1, .4)}),(-.8,{sq(1.25, 1.02, .4)})], segs=8)')
    for k, z in enumerate([-.85, 0, .85]):
        parts[f'h_rib{k}'] = plate([(1.2, -.7), (1.75, -1.5), (2.2, -3.2), (2.6, -5.6), (1.9, -5.6), (1.7, -3.2), (1.25, -1.5)], .26) + f' | move(0,0,{z})' + both
        if k < 2: parts[f'g_slit{k}'] = box(.08, 1.2, .34, (1.62, -2.3, z + .42), 0, (0, 0, 10)) + both
    for k, x in enumerate([-.72, 0, .72]):
        parts[f'g_mouth{k}'] = box(.42, .7, .1, (x, -2.6, -1.36), 0); parts[f't_bar{k}'] = box(.1, 1.6, .2, (x + .34, -2.5, -1.46), 0)
    parts['h_hood'] = 'box(2.5,.4,.7) | bevel(all,.12) | rot(-18,0,0) | move(0,-1.72,-1.34)'
    for k, (x, h) in enumerate([(-.8, 4.4), (.75, 3.2)]):
        parts[f'h_stack{k}'] = cyls([(-2.6, .62), (-1.2, .44), (h * .8, .32), (h * .84, .42), (h, .4)], 10) + f' | move({x},0,1.75)'
        parts[f'g_stack{k}'] = rod(.3, .08, (x, h + .02, 1.75), 'y', 10)
        for j, y in enumerate([.2, h * .5]): parts[f't_hoop{k}{j}'] = f'torus({f(.42 - .02 * y)},.07,segs=10) | rot(90,0,0) | move({x},{f(y)},1.75)'
    parts['t_feed'] = hose(smooth([(1.1, -.6, .2), (1.9, -.2, .9), (1.6, -.9, 1.8), (.8, -1.2, 1.9)], 3), .14); parts['t_feedl'] = hose(smooth([(-1.1, -.6, -.2), (-2.1, -.6, .2), (-2.5, -2.4, .4), (-2.4, -5, .4)], 3), .16)
    parts['g_band'] = 'torus(.95,.05,segs=18) | rot(90,0,0) | move(0,-.42,0)'
    return parts

def beacon():
    """A signal beacon: three tall fins curling in over whatever stands on the pad between them, their edges alight."""
    parts = {}
    for k in range(3):
        rib = smooth([(1.25, -.9), (1.35, .2), (1.15, 1.5), (.62, 2.9), (.16, 4.4)], 3)
        parts[f'h_fin{k}'] = around(curl(rib, -.62, -.03, .26), k * 120 + 30)
        parts[f'g_fin{k}'] = around(hose([(x - .03, y, 0) for x, y in rib[4:11]], .05), k * 120 + 30)
        parts[f'h_foot{k}'] = around('box(.9,.5,.7) | bevel(all,.12) | move(1.5,-.2,0)', k * 120 + 30)
    parts['t_ring'] = 'torus(.8,.07,segs=16) | rot(90,0,0) | move(0,2.35,0)'
    parts['g_tip'] = ball(.12, .2, .12, (0, 4.6, 0), 6)
    return parts

def choirspire():
    """One voice of the choir: a bundle of organ pipes wound round a dark core, with four prongs held up round the note (stand at y = 0)."""
    parts = {}
    star = lambda r, t: '[' + ','.join(P((r if k % 2 else r * .74) * cos(radians(k * 22.5 + t)), (r if k % 2 else r * .74) * sin(radians(k * 22.5 + t))) for k in range(16)) + ']'
    parts['h_core'] = up('loft([' + ','.join(f'({f(y)},{star(r, t)})' for y, r, t in [(-13, 1.05, 0), (-10.5, .78, 8), (-7, .62, 16), (-3.5, .54, 24), (-.9, .46, 32), (-.3, .62, 38), (0, .55, 40)]) + '], segs=16)')
    for k in range(7):
        top, r = [-.8, -3.2, -1.7, -5.0, -2.4, -4.1, -6.0][k], .17 - .008 * (k % 3)
        def at(y, out=0, k=k): a = radians(k * 360 / 7 + (y + 13) * 9); R = .92 - .03 * (y + 13) + out; return (R * cos(a), y, R * sin(a))
        parts[f'h_pipe{k}'] = hose([at(-13 + (top + 13) * j / 7) for j in range(8)], r); x, y, z = at(top, 0)
        parts[f'g_mouth{k}'] = ball(.09, .3, .09, at(top - 1.1, r * .75), 6)
        parts[f't_cap{k}'] = f'cone({f(r)},{f(r * 1.7)},.4,segs=8) | rot(-90,0,0) | move{P(x, y + .12, z)}'
    for k, y in enumerate([-9.6, -6.4, -3.0]): parts[f't_band{k}'] = f'torus({f(.98 - .03 * (y + 13))},.1,segs=16) | rot(90,0,0) | move(0,{y},0)'
    for k in range(4): horns(parts, f'h_prong{k}', [(.4, -.5, 0), (.95, -.1, 0), (1.12, .7, 0), (.86, 1.9, 0)], .17, .02, 5, 2, f' | rot(0,{k * 90 + 45},0)')
    return parts

# ---- Built things ---------------------------------------------------------------------------------------------------------------------
def buttress():
    """An armoured rib that climbs a wall three units high and hooks over the edge of its roof. The wall faces -z, its foot at the origin."""
    parts = dict(h_rib=plate([(-1.05, -.8), (-.95, .5), (-.55, 1.6), (-.46, 2.7), (-.2, 3.25), (.85, 3.3), (.95, 3.05), (.12, 3.0), (.12, -.8)], .62, .05) + ' | rot(0,-90,0)')
    parts['t_foot'] = 'box(1.0,.7,1.2) | bevel(all,.14) | move(0,-.15,-.62)'; parts['g_lamp'] = box(.2, .9, .06, (0, 2.05, -.62), 0, (6, 0, 0))
    parts['t_pipe'] = hose([(.5, -.6, -.16), (.5, 2.9, -.16), (.5, 3.14, .1), (.5, 3.14, .8)], .1); parts['h_plate'] = 'box(1.5,1.0,.3) | bevel(all,.1) | move(0,1.15,-.2)'
    return parts

def roofplant():
    """What stands on a roof: coolers, a ribbed tank, ducts and an aerial, four units by three."""
    parts = dict(h_deck='box(4.0,.3,3.0) | bevel(all,.1) | move(0,.1,0)')
    for k, x in enumerate([-1.2, .1]):
        parts[f'h_cool{k}'] = cyls([(.2, .62), (.55, .5), (.95, .46), (1.2, .56)], 12) + f' | cut(cyl(.42,.5,segs=12,axis=y) | move(0,1.15,0)) | move({x},0,-.7)'; parts[f'g_cool{k}'] = rod(.4, .05, (x, .95, -.7), 'y', 10)
    parts['h_tank'] = 'cyl(.5,2.6,segs=12,axis=x) | bevel(all,.16) | move(-.4,.8,.8)'
    for k in range(4): parts[f't_hoop{k}'] = f'cyl(.56,.12,segs=12,axis=x) | move({f(-1.35 + k * .63)},.8,.8)'
    parts['h_hut'] = 'box(1.0,1.3,1.7) | bevel(all,.14) | cut(box(.3,.16,1.1), at=[(.5,.3,0),(.5,0,0)]) | move(1.45,.8,.2)'; parts['g_hut'] = box(.5, .16, .06, (1.45, 1.1, -.68), 0)
    parts['t_duct'] = hose(smooth([(-.2, .5, .1), (.3, 1.2, .2), (.9, 1.2, .3)], 3), .16); parts['t_aerial'] = 'cone(.1,.02,2.6,segs=5) | rot(-90,0,0) | move(1.7,2.6,.7)'
    for k, y in enumerate([2.2, 2.8]): parts[f't_yard{k}'] = rod(.035, .9 - k * .3, (1.7, y, .7), 'z', 4)
    return parts

def commmast():
    """A listening mast five units high: an open tower in three stages, dishes at each, footed in four shoes."""
    parts = {}
    for k, (y0, y1, w) in enumerate([(0, 2.1, .62), (2.1, 3.7, .44), (3.7, 4.9, .28)]):
        lattice(parts, f't_st{k}', (0, y0, 0), (0, y1, 0), w, 4 - k, .05); parts[f'h_col{k}'] = f'box({f(w * 1.5)},.16,{f(w * 1.5)}) | bevel(all,.04) | move(0,{f(y1)},0)'
    parts['h_core'] = rod(.11, 4.8, (0, 2.4, 0), 'y', 6)
    dish(parts, 'big', .8, .3, ' | rot(-18,0,0) | move(0,2.75,.42)', 14); dish(parts, 'mid', .5, .2, ' | rot(-8,130,0) | move(.3,3.9,-.22)', 12, False); dish(parts, 'low', .5, .2, ' | rot(4,-110,0) | move(-.42,1.5,-.16)', 12, False)
    parts['t_whip'] = 'cone(.05,.01,1.8,segs=4) | rot(-90,0,0) | move(0,5.8,0)'; parts['g_top'] = ball(.09, .09, .09, (0, 5.02, .1), 6); parts['g_low'] = ball(.08, .08, .08, (.34, 2.16, .34), 6)
    for k in range(4): parts[f'h_shoe{k}'] = around('box(.5,.5,.4) | bevel(all,.08) | move(.55,0,0)', k * 90 + 45)
    return parts

def bigdish():
    """A great radio dish, six units across, on a turning yoke, looking up over the horizon."""
    parts = dict(h_drum=cyls([(-.8, 1.5), (0, 1.4), (.5, 1.1), (.9, .9)], 14)); dish(parts, 'cup', 3.1, 1.15, ' | rot(-38,0,0) | move(0,3.1,.3)', 24)
    parts['h_yoke'] = plate([(.9, .6), (1.35, .7), (1.5, 2.6), (1.15, 3.5), (.8, 3.4), (.95, 2.4)], .7) + both; parts['t_axle'] = rod(.24, 2.8, (0, 3.0, 0), 'x', 8)
    parts['h_counter'] = 'box(1.5,1.1,1.3) | bevel(all,.2) | rot(-38,0,0) | move(0,2.3,-1.0)'; parts['g_drum'] = 'torus(1.3,.06,segs=18) | rot(90,0,0) | move(0,.28,0)'
    for k in range(6): parts[f't_foot{k}'] = around('box(.8,.5,.5) | bevel(all,.1) | move(1.5,0,0)', k * 60 + 30)
    return parts

def launcharch():
    """Two great claws rising either side of a launch pad, closing seven units over it: clear for five across."""
    parts, rib = {}, smooth([(3.6, -1.4), (3.9, .8), (3.7, 3.0), (2.7, 5.2), (.7, 6.9)], 3)
    parts['h_claw'] = curl(rib, -1.15, -.1, .9) + both
    parts['g_claw'] = hose([(x - .04, y, 0) for x, y in rib[2:12]], .09) + both
    for k in range(5):
        x, y = rib[2 + k * 2]; x1, y1 = rib[3 + k * 2]; a = degrees(atan2(y1 - y, x1 - x)); w = 1.15 - k * .18
        parts[f'h_scute{k}'] = f'box(1.15,{f(w)},{f(1.5 - k * .14)}) | bevel(all,.2) | move(0,{f(-w * .55)},0) | rot(0,0,{f(a)}) | move{P(x, y, 0)}' + both
    parts['h_foot'] = 'box(2.4,1.4,2.6) | bevel(all,.3) | move(4.5,-.2,0)' + both; parts['t_ram'] = hose([(5.3, .3, 0), (5.2, 2.0, 0), (4.3, 3.6, 0)], .2) + both
    parts['g_foot'] = box(.1, .3, 1.5, (3.28, .1, 0), 0) + both
    return parts

def silogantry():
    """The tower beside a silo, five units high, with a swinging arm and clamps held out over the shaft towards -x."""
    parts = {}
    lattice(parts, 't_tower', (0, 0, 0), (0, 4.8, 0), .74, 6, .06)
    for k, y in enumerate([.1, 1.6, 3.2, 4.8]): parts[f'h_deck{k}'] = f'box(1.15,.14,1.15) | bevel(all,.04) | move(0,{f(y)},0)'
    parts['h_lift'] = 'box(.5,.9,.5) | bevel(all,.08) | move(0,2.3,0)'; parts['h_cap'] = 'box(1.0,.6,1.3) | bevel(all,.16) | move(.1,5.15,0)'
    lattice(parts, 't_arm', (-.3, 3.7, 0), (-2.4, 3.9, 0), .42, 4, .05); lattice(parts, 't_armb', (-.3, 1.95, 0), (-1.5, 2.0, 0), .34, 3, .045)
    for n, (a0, a1) in dict(r=(12, 160), l=(-12, -160)).items(): parts[f'h_jaw{n}'] = plate(sickle(0, 0, .8, .8, a0, a1, .2, .08, 7), .24) + ' | rot(90,0,0) | move(-3.1,3.9,0)'
    parts['t_hose'] = hose(smooth([(-.4, 4.6, .2), (-1.6, 4.9, .3), (-2.6, 4.3, .2), (-2.7, 3.2, .1)], 3), .08); parts['t_hoseb'] = hose(smooth([(-.4, 4.4, -.2), (-1.4, 4.5, -.3), (-2.2, 3.6, -.3), (-2.3, 2.4, -.2)], 3), .07)
    parts['t_mast'] = 'cone(.08,.02,2.0,segs=5) | rot(-90,0,0) | move(.2,6.3,.3)'; parts['g_mast'] = ball(.1, .1, .1, (.2, 7.35, .3), 6); parts['g_deck'] = box(.06, .2, .8, (-.6, 4.8, 0), 0); parts['g_arm'] = ball(.08, .08, .08, (-2.4, 3.55, 0), 6)
    return parts

def siloring():
    """Eight blast petals thrown open round the mouth of a silo 3.2 units across."""
    parts = {}
    for k in range(8):
        parts[f'h_petal{k}'] = around('loft([(0,[(-.62,-.12),(.62,-.12),(.62,.12),(-.62,.12)]),(.9,[(-.5,-.12),(.5,-.12),(.5,.1),(-.5,.1)]),(1.5,[(-.16,-.07),(.16,-.07),(.16,.05),(-.16,.05)])], segs=4) | rot(-52,0,0) | move(0,.08,2.0)', k * 45 + 22.5)
        parts[f't_hinge{k}'] = around('cyl(.14,1.1,segs=6,axis=x) | move(0,.1,1.98)', k * 45 + 22.5); parts[f'g_hinge{k}'] = around(box(.5, .06, .1, (0, .03, 1.72), 0), k * 45 + 22.5)
    return parts

def spheretank():
    """A pressure sphere three units across on splayed legs, a walk round its middle and a stair up to it."""
    parts = dict(h_ball='sphere(1.5,segs=18) | move(0,2.1,0)', t_walk='torus(1.62,.09,segs=20) | rot(90,0,0) | move(0,2.1,0)', t_rail='torus(1.7,.035,segs=20) | rot(90,0,0) | move(0,2.5,0)')
    for k in range(8):
        parts[f'h_leg{k}'] = around(hose([(1.36, 2.0, 0), (1.62, .6, 0), (1.75, -.8, 0)], .13), k * 45 + 22.5)
        parts[f't_tie{k}'] = around(hose([(1.6, .3, .6), (1.6, 1.4, -.6)], .04), k * 45)
    parts['h_crown'] = cyls([(3.5, .5), (3.8, .36), (3.95, .34)], 10); parts['t_vent'] = hose(smooth([(0, 3.8, 0), (.1, 4.5, 0), (.6, 4.6, 0)], 3), .1); parts['t_fall'] = hose(smooth([(0, .7, 0), (.3, .1, .3), (1.6, -.1, 1.6), (2.6, -.1, 2.0)], 3), .18)
    for k in range(9): parts[f't_stair{k}'] = around(box(.5, .05, .22, (1.95, .1 + k * .24, 0), 0), k * 11 - 10)
    parts['g_band'] = 'torus(1.505,.03,segs=20) | rot(90,0,0) | move(0,1.72,0)'; parts['g_top'] = ball(.1, .1, .1, (.6, 4.75, 0), 6)
    return parts

def derrick():
    """A drilling derrick 4.6 units high over a wellhead, open all round at the foot."""
    parts, levels = {}, [2.0, 2.7, 3.3, 3.8, 4.2]; w = lambda y: .95 - y * .155
    for k, (x, z) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)]):
        parts[f'h_leg{k}'] = hose([(x * w(y), y, z * w(y)) for y in (-.6, 2, 4.4)], .085); parts[f'h_shoe{k}'] = f'box(.5,.3,.5) | bevel(all,.08) | move{P(x * .98, .05, z * .98)}'
    for k, y in enumerate(levels):
        for side in range(4):
            parts[f't_bar{k}{side}'] = around(box(2 * w(y), .08, .08, (0, y, w(y)), 0), side * 90)
            if k < 4: y1 = levels[k + 1]; s = 1 if (k + side) % 2 else -1; parts[f't_x{k}{side}'] = around(hose([(-s * w(y), y, w(y)), (s * w(y1), y1, w(y1))], .04), side * 90)
    parts['h_crown'] = 'box(.95,.34,.95) | bevel(all,.08) | move(0,4.5,0)'; parts['h_wheel'] = 'cyl(.36,.16,segs=14,axis=x) | move(0,4.9,0)'; parts['t_fork'] = box(.5, .4, .2, (0, 4.8, 0))
    parts['t_string'] = rod(.06, 1.2, (0, 3.9, 0), 'y', 6); parts['h_block'] = 'box(.4,.5,.3) | bevel(all,.08) | move(0,3.2,0)'
    parts['h_shed'] = 'box(.9,.8,1.5) | bevel(all,.12) | cut(box(.3,.12,1.0), at=[(-.45,.1,0),(-.45,-.15,0)]) | move(-1.75,.3,1.6)'; parts['t_line'] = hose(smooth([(-1.5, .7, 1.4), (-1.2, 1.8, 1.1), (-.6, 3.2, .3)], 2), .05); parts['t_exhaust'] = rod(.09, 1.1, (-1.9, 1.1, 2.1), 'y', 6)
    parts['g_top'] = ball(.1, .1, .1, (0, 5.34, 0), 6); parts['g_shed'] = box(.4, .14, .05, (-1.75, .5, .83), 0)
    for side in (1, -1): parts[f'g_bar{"rl"[side < 0]}'] = box(.5, .05, .05, (0, 2.7, side * (w(2.7) + .06)), 0)
    return parts

def pipecradle():
    """A pair of splayed legs holding up a pipe whose middle is at y = 0."""
    parts = {}
    for s in (1, -1):
        n = 'rl'[s < 0]; parts[f'h_leg{n}'] = hose([(s * .3, -.25, 0), (s * .62, -1.2, 0), (s * .8, -2.4, 0)], .09)
        parts[f'h_arm{n}'] = plate(sickle(0, 0, .42, .42, 0 if s > 0 else 180, -90 if s > 0 else 270, .12, .12, 5), .34)
    parts['t_tie'] = rod(.05, 1.1, (0, -1.0, 0), 'x', 5); parts['t_band'] = 'torus(.3,.06,segs=14)'; parts['g_lamp'] = box(.12, .12, .36, (0, -.46, 0), 0)
    return parts

def stackcluster():
    """Four smokestacks, the tallest nine units, on a house of furnaces tied together with pipes."""
    parts = {}
    for k, (x, z, h, w) in enumerate([(-1.5, .4, 9.2, .62), (.4, 1.2, 7.4, .56), (1.9, 0, 5.8, .5), (.3, -1.0, 4.4, .4)]):
        parts[f'h_stack{k}'] = cyls([(0, w * 1.5), (h * .16, w), (h * .84, w * .74), (h * .88, w * 1.06), (h, w)], 12) + f' | move{P(x, 0, z)}'
        parts[f'g_stack{k}'] = rod(w * .74, .08, (x, h + .02, z), 'y', 10); parts[f't_ladder{k}'] = box(.08, h * .8, .26, (x + w, h * .44, z), 0)
        for j, t in enumerate([.3, .55, .74]): parts[f't_hoop{k}{j}'] = f'torus({f(w * (1.04 - t * .28))},.08,segs=12) | rot(90,0,0) | move{P(x, h * t, z)}'
    parts['h_house'] = up('loft([(-1.6,[(-3.2,-2.4),(3.2,-2.4),(3.2,2.4),(-3.2,2.4)]),(.9,[(-2.9,-2.1),(2.9,-2.1),(2.9,2.1),(-2.9,2.1)]),(1.3,[(-2.4,-1.6),(2.4,-1.6),(2.4,1.6),(-2.4,1.6)])], segs=4)')
    for k in range(5): parts[f'h_rib{k}'] = f'box(.3,2.8,.5) | bevel(all,.08) | move{P(-2.4 + k * 1.2, -.3, -2.35)}'
    for k in range(4): parts[f'g_fire{k}'] = box(.6, .5, .1, (-1.8 + k * 1.2, -.1, -2.26), 0)
    for k, pts in enumerate([[(-1.5, 4.2, .4), (-.6, 4.8, .8), (.4, 4.4, 1.2)], [(.4, 3.2, 1.2), (1.2, 3.8, .7), (1.9, 3.2, 0)], [(2.8, .6, 1.2), (3.8, 1.0, 1.2), (3.9, -1.4, 1.2)], [(-2.8, .6, 1), (-3.7, 1.8, 1), (-2.2, 2.6, .6)]]): parts[f't_feed{k}'] = hose(smooth(pts, 3), .17)
    return parts

def radome():
    """A ribbed white dome on a drum, three units across, with a smaller one beside it."""
    parts = dict(h_drum=cyls([(-1.2, 1.6), (.9, 1.5), (1.1, 1.62), (1.3, 1.5)], 16), h_dome='sphere(1.55,segs=18) | scale(1,1.04,1) | move(0,2.2,0)')
    for k in range(6): parts[f't_rib{k}'] = around(hose([(1.58 * cos(radians(a)), 2.2 + 1.64 * sin(radians(a)), 0) for a in range(-30, 211, 24)], .045), k * 30)
    parts['t_belt'] = 'torus(1.59,.05,segs=20) | rot(90,0,0) | move(0,2.2,0)'; parts['h_small'] = 'sphere(.7,segs=12) | move(2.0,1.2,.8)'; parts['h_stem'] = cyls([(-1.2, .5), (.8, .4)], 8) + ' | move(2.0,0,.8)'
    for k in range(5): parts[f'g_port{k}'] = around(box(.5, .16, .06, (0, .5, 1.56), 0), k * 72 + 20)
    parts['t_pipe'] = hose(smooth([(1.2, .6, .5), (1.7, .9, .7), (2.0, .7, .8)], 3), .12); parts['g_top'] = ball(.08, .08, .08, (0, 3.9, 0), 6); parts['t_mast'] = rod(.04, .4, (0, 3.75, 0), 'y', 5)
    return parts

def bridgetruss():
    """The trusses of a bridge fourteen units long, its deck at y = 0 and 2.8 across: bowed above, arched below."""
    parts, n = {}, 10
    top = lambda z: .35 + 1.5 * (1 - (z / 7) ** 2); low = lambda z: -.35 - 3.0 * (abs(z) / 7) ** 2.2
    zs = [-7 + 14 * k / n for k in range(n + 1)]
    parts['h_top'] = hose([(1.55, top(z), z) for z in zs], .13) + both; parts['h_low'] = hose([(1.4, low(z), z) for z in zs], .18) + both; parts['h_chord'] = box(.24, .4, 14.2, (1.5, -.15, 0), .05) + both
    for k, z in enumerate(zs):
        parts[f't_post{k}'] = hose([(1.55, top(z), z), (1.5, 0, z), (1.4, low(z), z)], .06) + both
        if k < n: z1 = zs[k + 1]; parts[f't_diag{k}'] = hose([(1.55, top(z), z), (1.5, 0, z1)] if z < 0 else [(1.5, 0, z), (1.55, top(z1), z1)], .05) + both
        if k % 2 == 1: parts[f't_under{k}'] = rod(.07, 2.8, (0, low(z), z), 'x', 5)
    for k, z in enumerate([7.2, -7.2]): parts[f'h_heel{k}'] = f'box(.9,3.8,1.3) | bevel(all,.16) | move(1.5,-1.9,{z})' + both
    for k, z in enumerate([-4.2, 0, 4.2]): parts[f'g_lamp{k}'] = box(.08, .1, 1.0, (1.4, .12, z), 0) + both
    return parts

def domeribs():
    """Outer ribs for Shepherd Moon's dome, 17 by 15.6 units, with a lantern at the crown."""
    parts = {}
    for k, a in enumerate([14, 45, 76, 107, 136, 162]):
        r = 1 / hypot(sin(radians(a)) / 8.6, cos(radians(a)) / 7.8); turn = f' | rot(0,{f(90 - a + 180)},0)'
        parts[f'h_rib{k}'] = plate(sickle(0, 1.3, r + .35, 3.9, -6, 84, .5, .3, 12), .5) + turn + both; parts[f'h_heel{k}'] = f'box(1.5,2.0,1.3) | bevel(all,.22) | move({f(r + .55)},.8,0){turn}' + both
        parts[f'g_heel{k}'] = box(.08, .9, .24, (r + 1.32, 1.0, 0), 0) + turn + both
    parts['h_crown'] = cyls([(4.7, 1.5), (5.1, 1.35), (5.4, .9), (6.4, .7), (6.6, .95), (6.9, .5)], 12); parts['g_crown'] = 'torus(.78,.1,segs=14) | rot(90,0,0) | move(0,5.9,0)'; parts['t_spire'] = 'cone(.16,.02,4.2,segs=6) | rot(-90,0,0) | move(0,8.9,0)'
    for k, (y, w) in enumerate([(7.8, 1.4), (8.8, .9)]): parts[f't_yard{k}'] = rod(.05, w, (0, y, 0), 'x', 4)
    parts['g_top'] = ball(.14, .14, .14, (0, 11.1, 0), 6)
    return parts

def massdriver():
    """A gun for throwing ore at the sky: thirty units of rail through thirteen hoops, rising towards +z from its breech."""
    parts, tail = {}, ' | rot(-24,0,0) | move(0,1.6,0)'
    for s in (1, -1): parts[f'h_rail{"rl"[s < 0]}'] = f'box(.4,.7,31) | bevel(all,.08) | move({.95 * s},0,14){tail}'
    parts['g_rail'] = box(.5, .08, 28, (0, -.42, 14), 0) + tail; parts['t_bed'] = f'box(1.7,.3,30) | move(0,-.62,14){tail}'
    for k in range(13):
        z = 1 + k * 2.35; s = 1.0 - k * .018
        for j, (x, y, w, h) in enumerate([(1.6, 0, .5, 2.6), (-1.6, 0, .5, 2.6), (0, 1.5, 2.6, .5), (0, -1.5, 2.6, .5)]): parts[f'h_hoop{k}{j}'] = f'box({f(w * s)},{f(h * s)},.6) | bevel(all,.12) | move{P(x * s, y * s, z)}{tail}'
        parts[f'g_hoop{k}'] = box(.08, 1.6, .24, (1.32 * s, 0, z), 0) + tail
    for k, d in enumerate([7, 14, 21]):
        z, y = d * cos(radians(24)), .1 + d * sin(radians(24))
        for s in (1, -1): parts[f'h_leg{k}{"rl"[s < 0]}'] = hose([(s * .9, y, z), (s * 1.5, y * .4, z + .4), (s * 2.4, -2, z + .8)], .26)
        parts[f't_tie{k}'] = rod(.12, 3.0, (0, y * .42, z + .4), 'x', 6)
    parts['h_breech'] = 'box(4.4,3.4,4.6) | bevel(all,.5) | cut(box(.6,.3,3.2), at=[(2.1,.6,0),(2.1,0,0),(-2.1,.6,0),(-2.1,0,0)]) | move(0,1.2,-1.8)'; parts['h_coil'] = 'cyl(1.3,2.4,segs=14,axis=x) | bevel(all,.2) | move(0,3.4,-2)'; parts['g_coil'] = rod(1.34, .3, (0, 3.4, -2), 'x', 14)
    for k, x in enumerate([-2.9, 2.9]): parts[f'h_cap{k}'] = cyls([(-1.5, .8), (1.6, .75), (2.3, .5), (2.6, .2)], 10) + f' | move({x},0,-2.6)'
    return parts

def beamtower():
    """The dress of Suncatcher's beam tower: eight blades climbing a drum 4.4 across and ten high, opening at the top."""
    parts, rib = {}, smooth([(3.7, -.4), (3.1, .9), (2.5, 2.8), (2.35, 6.0), (2.5, 8.8), (3.3, 10.8), (3.9, 13.2)], 3)
    for k in range(8):
        parts[f'h_rib{k}'] = around(curl(rib, .75, .04, .42), k * 45 + 22.5); parts[f'g_rib{k}'] = around(hose([(x + .02, y, 0) for x, y in rib[6:15]], .06), k * 45 + 22.5)
        parts[f'h_panel{k}'] = around('box(.2,3.4,1.2) | bevel(all,.08) | cut(box(.2,.14,.8), at=[(.1,1.1,0),(.1,.7,0),(.1,.3,0)]) | move(2.24,6.6,0)', k * 45)
    for k, y in enumerate([4.2, 8.9]): parts[f't_band{k}'] = f'torus(2.26,.16,segs=20) | rot(90,0,0) | move(0,{y},0)'
    parts['g_band'] = 'torus(2.28,.07,segs=20) | rot(90,0,0) | move(0,4.7,0)'
    return parts

def suncollector():
    """A flower of mirrors twenty-six units across, turned to the light (it faces -z), on a braced stem."""
    parts = {}
    for k in range(12):
        long = k % 2 == 0; r1, w, lean = (13, 2.3, -20) if long else (9.6, 1.9, -9); turn = f' | rot({lean},0,0) | rot(0,0,{k * 30})'
        parts[f'h_petal{k}'] = plate([(-.5, 2.2), (.5, 2.2), (w, r1 * .62), (w * .72, r1 * .84), (0, r1), (-w * .72, r1 * .84), (-w, r1 * .62)], .24, .06) + turn
        parts[f't_vein{k}'] = hose([(0, 2.0, .3), (0, r1 * .92, .3)], .12) + turn; parts[f'g_edge{k}'] = box(.12, r1 * .5, .1, (0, r1 * .5, -.16), 0) + turn
    parts['h_hub'] = f'loft([(-1.6,{ellipse(1.2, 1.2, 14)}),(-.6,{ellipse(2.3, 2.3, 14)}),(1.0,{ellipse(2.1, 2.1, 14)}),(2.6,{ellipse(1.0, 1.0, 14)})], segs=14)'; parts['g_hub'] = ball(1.0, 1.0, .5, (0, 0, -1.7), 12)
    horns(parts, 'h_stem', [(0, 0, 1.8), (0, -3, 3.6), (0, -9, 3.4), (0, -17, 2.0)], .9, 1.7, 8, 3)
    for s in (1, -1): horns(parts, f'h_prop{"rl"[s < 0]}', [(s * .6, -4, 3.6), (s * 3.4, -9, 3.8), (s * 5.6, -17, 4.6)], .5, .8, 6, 2)
    return parts

def ruin():
    """A tower broken off at the fifth floor: bent columns, sagging slabs and a little of its front still hanging on."""
    parts, t = {}, ' | rot(5,0,-7)'
    for k, (x, z, h) in enumerate([(.62, .62, 4.9), (-.62, .62, 3.4), (-.62, -.62, 5.6), (.62, -.62, 2.3), (0, .62, 4.1), (-.62, 0, 4.6)]): parts[f'h_col{k}'] = hose([(x, -1.5, z), (x, h * .7, z), (x + .12 * sin(k * 2.1), h, z + .12 * cos(k * 3.3))], .085) + t
    for k in range(6):
        cut = [None, None, (1.2, 10), (.9, 30), (.6, 45), (.1, 25)][k]
        parts[f't_slab{k}'] = 'box(1.5,.11,1.5)' + (f' | cut(box(1.6,.6,1.6) | rot(0,{cut[1]},0) | move({f(cut[0])},0,{f(-cut[0] * .8)}))' if cut else '') + f' | rot({f([0, 1, -2, 4, -5, 9][k])},0,{f([0, -1, 2, -3, 6, 4][k])}) | move(0,{f(.1 + k * .84)},0)' + t
    for k, (side, x, y, w, h) in enumerate([(0, -.2, .55, 1.0, .74), (0, -.3, 1.4, .8, .72), (90, .1, .55, 1.2, .74), (90, .3, 1.4, .7, .72), (90, .35, 2.24, .6, .72), (180, -.25, .55, .9, .74), (270, .1, 1.4, 1.0, .72), (270, .3, 3.0, .6, .7)]):
        parts[f'h_face{k}'] = f'box({f(w)},{f(h)},.08) | cut(box(.16,.3,.3), at=[({f(-w * .28)},0,0),(0,0,0),({f(w * .28)},0,0)]) | move({f(x)},{f(y)},.74) | rot(0,{side},0)' + t
    for k, (x, z, r) in enumerate([(1.3, .2, .34), (-1.1, 1.1, .42), (.4, -1.4, .38), (-1.4, -.5, .3)]): parts[f'h_fall{k}'] = f'box({f(r * 2)},{f(r)},{f(r * 1.5)}) | rot({k * 23 + 12},{k * 50},{k * 17 - 20}) | move{P(x, .05, z)}'
    parts['g_last'] = box(.12, .2, .05, (-.3, 1.4, -.75), 0) + t
    return parts

def choirhorn():
    """Three trumpets grown out of the ground to listen, the tallest seven units, their throats alight."""
    parts = {}
    for k, (pts, s) in enumerate([([(0, -1.5, 0), (.3, 2.0, .2), (-.1, 4.6, 0), (-1.4, 6.0, -1.2)], 1.0), ([(.9, -1.5, .6), (1.6, 1.2, .9), (2.2, 2.9, .5), (3.2, 3.6, -.6)], .74), ([(-.8, -1.5, .7), (-1.5, .9, 1.2), (-2.6, 2.0, 1.0), (-3.4, 2.3, 0)], .6)]):
        horns(parts, f'h_stem{k}', pts, .52 * s, .26 * s, 8, 3)
        (x0, y0, z0), (x, y, z) = pts[-2], pts[-1]; l = hypot(x - x0, z - z0); turn = f' | rot({f(-degrees(atan2(y - y0, l)) * .5)},{f(degrees(atan2(x - x0, z - z0)))},0) | move{P(x, y, z)}'
        rings = lambda g: ','.join(f'({f(q * s)},{ellipse(r * s * g, r * s * g, 14)})' for q, r in [(-.5, .22), (.3, .34), (.9, .62), (1.3, 1.05), (1.5, 1.5)])
        parts[f'h_bell{k}'] = f'loft([{rings(1)}], segs=14) | cut(loft([{rings(.86)}], segs=14) | move(0,0,{f(.1 * s)}))' + turn; parts[f'g_throat{k}'] = ball(.3 * s, .3 * s, .12, (0, 0, .34 * s), 10) + turn
        for j in range(5): parts[f't_rib{k}{j}'] = hose([(0, .28 * s, 0), (0, .66 * s, .85 * s), (0, 1.5 * s, 1.46 * s)], .05) + f' | rot(0,0,{j * 72})' + turn
        for j in (3, 6): parts[f't_band{k}{j}'] = f'torus({f((.52 - .03 * j) * s + .04)},.08,segs=10) | rot(90,0,0) | move{P(*smooth(pts, 3)[j])}'
    return parts

LANDMARKS = [rockarch, butte, seastack, hoodoos, iceblades, dunebones, pylon, smelter, beacon, choirspire, buttress, roofplant, commmast, bigdish, launcharch, silogantry, siloring, spheretank, derrick, pipecradle,
             stackcluster, radome, bridgetruss, domeribs, massdriver, beamtower, suncollector, ruin, choirhorn]
