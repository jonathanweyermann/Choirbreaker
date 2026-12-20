"""Great structures that stand round a sector: hull ribs, spires and wings built over the level's plain rooms.

Written like the craft in craft.py, with one unit to ten of the level's. Every part is solid to the ship: build.py cuts
each separate piece into slices along its length and packs a box for each, so curved ribs leave the air round them free.
A piece made to be used many times (an egg, a drill rig, a buoy) is set about its own middle.
High Station's pieces are all set about the middle of its hub (0, 0, 450), whose hull is 15 by 20 units, flat from -3 to 4
at the rim and rising to 7 in the middle. Omega's builders made the drum; the Choir is making it into a cathedral.
"""
from math import atan2, cos, degrees, radians, sin
from craft import f, P, body, box, rod, claw, ball, hose, scale_plate, both

RX, RZ, POWER = 15, 20, 2.5
def rim(a):
    """The hub's edge at `a` degrees round from its bow: x, z, and how far out that is."""
    c, s = sin(radians(a)), -cos(radians(a))
    r = (abs(c / RX) ** POWER + abs(s / RZ) ** POWER) ** (-1 / POWER)
    return c * r, s * r, r
def facing(x, z):
    """Which way the hub's wall faces at a point of its edge, in degrees from +z."""
    slope = lambda v, r: (abs(v / r) ** (POWER - 1)) / r * (1 if v > 0 else -1)
    return degrees(atan2(slope(x, RX), slope(z, RZ)))
def half_width(z): return RX * max(0, 1 - abs(z / RZ) ** POWER) ** (1 / POWER)
def ellipse(rx, ry, n=8): return '[' + ','.join(P(rx * cos(radians(360 / n * (k + .5))), ry * sin(radians(360 / n * (k + .5)))) for k in range(n)) + ']'
def plate(pts, t, bevel=0):
    """A plate cut to an outline of (x, y) points, standing across the z axis."""
    return f'extrude2d([{",".join(P(x, y) for x, y in pts)}], z0={f(-t / 2)}, z1={f(t / 2)})' + (f' | bevel(all,{f(bevel)})' if bevel else '')
def outward(e, a, r, y=0):
    """Turn a piece made along +x to face out from the hub at `a` degrees from its bow."""
    return f'{e} | move{P(r, y, 0)} | rot(0,{f(90 - a)},0)'
def arc(cx, cy, rx, ry, a0, a1, n): return [(cx + rx * cos(radians(a0 + (a1 - a0) * k / n)), cy + ry * sin(radians(a0 + (a1 - a0) * k / n))) for k in range(n + 1)]
def sickle(cx, cy, rx, ry, a0, a1, w0, w1, n=10):
    """A curved rib: an arc whose width runs from w0 to w1."""
    out, inn = arc(cx, cy, rx, ry, a0, a1, n), arc(cx, cy, rx, ry, a0, a1, n)
    band = []
    for k, (x, y) in enumerate(inn):
        w = w0 + (w1 - w0) * k / n; d = ((x - cx) ** 2 + (y - cy) ** 2) ** .5
        band.append((x - (x - cx) / d * w, y - (y - cy) / d * w))
    return out + band[::-1]

def stationhull():
    """Buttresses round the drum, armour hung between them (half of it never came), and the arch of the docking port."""
    parts = {}
    butt = [(-.7, -4.9), (.35, -4.3), (1.15, -2.2), (1.35, .3), (1.1, 2.6), (.75, 4.4), (-.7, 5.2)]
    for k, a in enumerate([17, 32, 46, 59, 103, 118, 133, 148, 164]):
        r = rim(a)[2]
        parts[f'h_butt{k}'] = outward(plate(butt, .55, .1), a, r) + both
        parts[f't_foot{k}'] = outward(plate([(-.4, -5.6), (.3, -4.6), (.3, -3.6), (-.4, -3.6)], .9), a, r) + both
        parts[f'h_pin{k}'] = outward(f'cone(.42,.03,{f(3.2 if k % 2 else 4.4)},segs=5) | rot(-90,0,0) | move(0,{f((3.2 if k % 2 else 4.4) / 2)},0)', a, r + .15, 4.4) + both
    # Armour: two tiers of big plates leaning out from the wall. The port side is whole; on the starboard side only a few came.
    spans = [(24.5, 2.6), (39, 2.5), (52.5, 2.5), (110.5, 2.5), (125.5, 2.6), (140.5, 2.9), (156, 3.1), (172, 3.0)]
    for side in (-1, 1):
        for k, (a, w) in enumerate(spans):
            x, z, r = rim(side * a); turn = facing(x, z)
            for tier, (y, h) in enumerate([(-1.3, 2.9), (2.0, 2.9)]):
                if side > 0 and (k + tier) % 3: continue
                if tier and k == 3: continue
                lean = 8 if tier else -6
                e = f'box({f(w * 1.28)},{f(h)},.55) | bevel(all,.16) | cut(box({f(w * .9)},.12,.4), at=[(0,{f(h * .22)},.3),(0,{f(-h * .22)},.3)]) | cut(box(.12,{f(h * .5)},.4), at=[({f(-w * .3)},0,.3),({f(w * .3)},0,.3)])'
                parts[f'h_arm{"ab"[side > 0]}{k}{tier}'] = f'{e} | rot({lean},0,0) | move(0,{f(y)},{f(.55)}) | rot(0,{f(turn)},0) | move{P(x, 0, z)}'
    # The bare side shows its ribs: two long stringers and conduits.
    for j, y in enumerate([-1.9, .3, 2.6]):
        parts[f't_string{j}'] = hose([(x * 1.018, y, z * 1.018) for x, z, _ in (rim(a) for a in range(22, 62, 6))], .13)
        parts[f't_stringb{j}'] = hose([(x * 1.018, y, z * 1.018) for x, z, _ in (rim(a) for a in range(104, 172, 7))], .13)
    # The port: three pointed arches, each standing further out than the last.
    for k, (w, top, z, t) in enumerate([(2.1, 2.7, -20.35, 1.3), (2.9, 4.1, -20.6, .9), (3.9, 8.8, -20.5, .5)]):
        thick = [.55, .6, .5][k]
        outer = [(w + thick, -3.4 - k * .3), (w + thick, .3), (w + thick * .75, 1.2 + k * .3), (w * .55 + thick * .5, 1.2 + (top - 1) * .62), (0, top + thick * 1.5)]
        inner = [(0, top), (w * .55, 1.0 + (top - 1) * .5), (w * .9, .9 + k * .2), (w, .2), (w, -3.4 - k * .3)]
        parts[f'h_arch{k}'] = plate(outer + inner, t) + f' | move(0,0,{f(z - k * .25)})' + both
    parts['g_arch'] = plate([(2.1, -2.4), (2.1, .2), (1.89, .9), (1.15, 1.85), (0, 2.7), (0, 2.58), (1.1, 1.78), (1.8, .86), (2.0, .2), (2.0, -2.4)], .2) + ' | move(0,0,-21.1)' + both
    parts['h_sill'] = 'box(6.6,.6,2.6) | bevel(all,.16) | move(0,-3.3,-20.7)'
    parts['t_lintel'] = 'cone(.5,.04,3.4,segs=5) | rot(-90,0,0) | move(0,11.4,-20.9)'
    # A rose window burns over the port, in a gable between the arches.
    parts['h_gable'] = plate([(0, 4.6), (2.6, 2.0), (2.6, 0), (3.9, 0), (3.9, 2.4), (0, 8.9)], .5) + ' | move(0,0,-20.35)' + both
    parts['h_rose'] = 'torus(1.28,.2,segs=24) | move(0,6.3,-20.8)'
    for k in range(8): parts[f't_rose{k}'] = f'box(.12,1.2,.3) | move(0,.66,0) | rot(0,0,{k * 45}) | move(0,6.3,-20.8)'
    for k in range(8): parts[f'g_rose{k}'] = f'sphere(1,segs=8) | scale(.2,.36,.06) | move(0,.82,0) | rot(0,0,{k * 45 + 22.5}) | move(0,6.3,-20.78)'
    parts['g_rose'] = 'sphere(1,segs=10) | scale(.3,.3,.08) | move(0,6.3,-20.9)'
    return parts

def stationcrown():
    """Flying ribs over the roof to a spine, with pinnacles where they land."""
    parts = dict(h_spine=f'loft([{",".join(f"({f(z)},[{P(-w, y - 1)},{P(w, y - 1)},{P(w * .55, y + .5)},{P(0, y + 1.1)},{P(-w * .55, y + .5)}])" for z, y, w in [(-19.5, 6.6, .12), (-16, 8.6, .75), (-6, 10.6, 1.0), (0, 11.2, 1.1), (6, 10.6, 1.0), (15, 8.8, .8), (20.5, 6.4, .12)])}], segs=5)')
    for k, (z, peak, w) in enumerate([(-15.6, 8.6, .8), (-9.4, 9.9, .95), (-5.2, 10.6, 1.0), (-1.6, 11.0, 1.05), (4.6, 10.7, 1.0), (9.6, 9.9, .95), (16.4, 8.4, .8)]):
        r = half_width(z) + .55
        parts[f'h_rib{k}'] = plate(sickle(.2, 3.2, r, peak - 2.9, 0, 88, w, w * .7), .6) + f' | move(0,0,{f(z)})' + both
        parts[f'h_heel{k}'] = f'box(1.5,2.6,1.1) | bevel(all,.2) | move{P(r - .35, 3.1, z)}' + both
        parts[f'h_spire{k}'] = f'cone(.5,.03,{f(4.2 + (k % 2) * 1.2)},segs=5) | rot(-90,0,0) | move{P(r - .35, 4.2 + (4.2 + (k % 2) * 1.2) / 2, z)}' + both
        parts[f't_cross{k}'] = rod(.12, 2 * r * .72, (0, peak * .72, z), 'x', 6)
    for k, (z0, z1, t) in enumerate([(-15.6, -9.4, .62), (-9.4, -5.2, .7), (4.6, 9.6, .7), (9.6, 16.4, .62)]):
        parts[f't_purlin{k}'] = hose([((half_width(z0) + .4) * .86, 3.2 + 6 * .5, z0), ((half_width(z1) + .4) * .86, 3.2 + 6 * .5, z1)], .12) + both
    parts['g_lamp'] = f'box(.16,.16,30) | move(0,9.55,0)'
    for k, z in enumerate([-15.6, -9.4, -5.2, 4.6, 9.6, 16.4]): parts[f'g_heel{k}'] = box(.12, .9, .5, (half_width(z) + .97, 3.1, z), 0) + both
    return parts

def stationorgan():
    """The voice: a great organ standing on the spine, its tallest pipes in the middle, and the halo's pipes."""
    parts = {}
    ranks = [(-8.2, 3.0), (-7.2, 3.9), (-6.2, 5.0), (-5.2, 4.3), (-4.2, 5.6), (-3.2, 7.2), (-2.1, 8.8), (-.9, 10.6), (.9, 10.6), (2.1, 8.8), (3.2, 7.2), (4.2, 5.6), (5.2, 4.3), (6.2, 5.0), (7.2, 3.9), (8.2, 3.0)]
    for k, (z, h) in enumerate(ranks):
        r, y0 = .36 + h * .016, 9.4 - abs(z) * .07
        parts[f'h_pipe{k}'] = f'cyl({f(r)},{f(h)},segs=12,axis=y) | cut(cyl({f(r * .72)},.9,segs=12,axis=y) | move(0,{f(h / 2)},0)) | cut(box(.9,.34,{f(r * .9)}) | move({f(r)},{f(-h / 2 + 1.9)},0)) | move{P(.72, y0 + h / 2, z)}' + both
        parts[f'g_mouth{k}'] = box(.08, .24, r * .8, (.72 + r * .5, y0 + 1.9, z), 0) + both
    parts['t_chest'] = 'box(2.6,1.0,18.2) | bevel(all,.2) | move(0,9.5,0)'
    parts['h_mast'] = 'cone(.5,.04,15,segs=6) | rot(-90,0,0) | move(0,17.5,0)'
    for k, y in enumerate([12.6, 16.2]): parts[f't_band{k}'] = f'box(2.5,.28,{f([9.6, 5.0][k])}) | bevel(all,.06) | move(0,{f(y)},0)'
    # The halo stands across the hub. Round its top the pipes run in waves, longest at the crown.
    for k, a in enumerate(range(26, 91, 8)):
        h = [2.2, 3.4, 2.6, 4.4, 3.2, 5.6, 4.0, 7.0, 8.6][k]; r = .34 + h * .014
        e = f'cyl({f(r)},{f(h)},segs=8,axis=y) | cut(cyl({f(r * .64)},.8,segs=8,axis=y) | move(0,{f(h / 2)},0)) | cut(box({f(r * .9)},.3,.9) | move(0,{f(-h / 2 + 1.2)},{f(-r)})) | move(0,{f(18.2 + h / 2)},0) | rot(0,0,{f(a - 90)}) | move(0,1,0)'
        parts[f'h_halo{k}'] = e + ('' if a == 90 else both)
    return parts

def stationhalo():
    """A broken ring of dark blocks round the hub; a fifth of it was never closed and shows its bare frame."""
    parts = {}
    for k in range(40):
        a = k * 9
        if 198 <= a <= 252: continue
        big = k % 4 == 2
        e = f'box({f(1.5 if big else 1.05)},{f(2.0 if big else 2.72)},{f(2.5 if big else 1.8)}) | bevel(all,.22)' + ('' if big else ' | cut(box(.5,1.9,.5), at=[(.55,0,.35),(.55,0,-.35)])')
        parts[f'{"t" if big else "h"}_seg{k}'] = f'{e} | move(17.7,0,0) | rot(0,0,{f(a)}) | move(0,1,0)'
        if not big: parts[f'g_seg{k}'] = f'box(.08,1.6,.3) | move(17.16,0,0) | rot(0,0,{f(a)}) | move(0,1,0)'
    for j, (r, z) in enumerate([(17.3, .6), (18.1, 0), (17.3, -.6)]):
        parts[f't_bare{j}'] = hose([(r * cos(radians(a)), 1 + r * sin(radians(a)), z) for a in range(191, 227 + j * 9, 6)], .14)
        parts[f't_bareb{j}'] = hose([(r * cos(radians(a)), 1 + r * sin(radians(a)), z) for a in range(240 + j * 3, 262, 5)], .14)
    # Long blades hang under it and reach out at its shoulders.
    for k, (a, l) in enumerate([(270, 6.5), (283, 4.2), (296, 3.0), (309, 2.2), (180, 1.4)]):
        parts[f'h_blade{k}'] = f'loft([(0,[(-.55,-.8),(.55,-.8),(.55,.8),(-.55,.8)]),({f(l * .6)},[(-.3,-.5),(.3,-.5),(.3,.5),(-.3,.5)]),({f(l)},[(-.04,-.06),(.04,-.06),(.04,.06),(-.04,.06)])], segs=4) | rot(0,90,0) | move(18,0,0) | rot(0,0,{f(a)}) | move(0,1,0)'
    # Plates that came adrift, or never reached their place.
    for k, (x, y, z, sx, sy, sz, rx, ry) in enumerate([(-15.6, -7.4, 2.4, 2.4, .4, 1.7, 30, 20), (-12.4, -13.8, -1.8, 1.6, .4, 2.2, -50, 60), (-19.2, -10.2, -3.6, 1.1, .35, 1.4, 70, 10), (-9.2, -17.4, 3.2, 2.0, .4, 1.2, 20, -40), (-17.4, -14.8, 5.2, .9, .3, .9, 45, 45), (-13.8, -10.6, -6.2, .8, .3, 1.3, 10, 70), (-21.4, -6.6, 1.2, 1.0, .3, .7, 80, 30)]):
        parts[f'h_drift{k}'] = f'box{P(sx, sy, sz)} | bevel(all,.1) | rot({rx},{ry},{rx // 2}) | move{P(x, y, z)}'
    return parts

def feather(*secs):
    """A long blade through sections (height, x, z of its leading edge, width, thickness), each a flat diamond."""
    return f'loft([{",".join(f"({f(y)},[{P(x - t * .2, -(z + w))},{P(x + t, -(z + w * .4))},{P(x - t * .2, -z)},{P(x - t, -(z + w * .4))}])" for y, x, z, w, t in secs)}], segs=4) | rot(-90,0,0)'

def stationarms():
    """Docking arms curving in either side of the approach, and wings of long blades fanned up and back from the quarters."""
    parts = dict(
        h_arm=claw((-40, 4.2, .9, .04, .04), (-37.5, 6.1, 1.0, .42, .6), (-33, 8.4, 1.0, .62, 1.0), (-27.5, 9.7, .8, .78, 1.35), (-22, 9.5, .5, .9, 1.6), (-15.5, 7.6, .2, 1.0, 1.8), n=8) + both,
        h_armtop=claw((-35.5, 8.4, 2.6, .03, .03), (-30.5, 10.2, 2.9, .34, .42), (-24, 10.9, 2.9, .5, .6), (-16, 10.0, 2.6, .6, .8), n=6) + both,
        h_armlow=claw((-33, 8.2, -1.4, .03, .03), (-28.5, 9.8, -1.8, .3, .42), (-22.5, 10.2, -2.1, .44, .6), (-16, 9.0, -2.1, .55, .75), n=6) + both)
    for k, (z, x) in enumerate([(-34.6, 7.7), (-31.2, 8.95), (-27.8, 9.6), (-24.4, 9.7)]):
        h = [1.9, 2.5, 2.9, 3.2][k]
        parts[f't_collar{k}'] = f'box(1.5,{f(h + .4)},.6) | bevel(all,.2) | move{P(x + .1, .8, z)}' + both
        parts[f'h_tine{k}'] = f'cone(.26,.02,{f(2.6 - k * .2)},segs=5) | rot(-90,0,0) | rot(0,0,-24) | move{P(x + .9, 3.0 + h * .4, z)}' + both
        parts[f'g_ring{k}'] = box(.1, .34, 1.5, (x - .74 + k * .02, .9, z + 1.7), 0) + both
    # The wings: five feathers a side, the longest inmost, each rising out of a block on the drum's quarter.
    for k in range(5):
        lean, long, z0 = k * 3.4, 19 - k * 2.9, 4.4 + k * 2.2
        x0 = half_width(z0 + 1) - .3
        parts[f'h_feather{k}'] = feather((-1 - k * .5, x0, z0, 2.2, .62), (long * .28, x0 + 2.4 + lean * .5, z0 + 1.6, 2.5, .55), (long * .58, x0 + 4.6 + lean * .95, z0 + 4.6, 2.2, .42), (long * .84, x0 + 5.6 + lean * 1.25, z0 + 8.4, 1.3, .24), (long, x0 + 5.8 + lean * 1.4, z0 + 11.6, .1, .03)) + both
        parts[f't_root{k}'] = f'box(2.2,3.2,2.0) | bevel(all,.35) | cut(box(.5,3.4,.4), at=[(1.0,0,.5),(1.0,0,-.5)]) | move{P(x0 + .2, -.6 - k * .4, z0 + 1.1)}' + both
        if k < 4: parts[f'g_wing{k}'] = hose([(x0 + 1.3 + lean * .25, long * .12, z0 + .5), (x0 + 2.4 + lean * .5, long * .28, z0 + 1.45), (x0 + 4.6 + lean * .95, long * .58, z0 + 4.4)], .07) + both
    for k in range(3):
        long, z0 = 13 - k * 2.6, 9 + k * 2.4; x0 = half_width(z0 + 1) - .4
        parts[f'h_low{k}'] = feather((1, x0, z0, 2.0, .5), (-long * .4, x0 + 1.8 + k, z0 + 1.8, 2.0, .42), (-long * .75, x0 + 2.6 + k * 1.6, z0 + 4.6, 1.2, .25), (-long, x0 + 2.4 + k * 2, z0 + 7.6, .08, .03)) + both
    return parts

def stationpods():
    """The two outlying modules as lanterns: a cage of claws round each, pinnacles over it and a long spike beneath."""
    parts = {}
    for name, (cx, cz), (rx, rz), y0, y1, door in (('w', (-22.3, -3.0), (2.7, 4.0), 2.1, 6.2, 0), ('e', (22.3, -6.0), (2.7, 5.0), -5.2, 0, 180)):
        for k in range(10):
            a = k * 36 + 18
            if abs((a - door + 180) % 360 - 180) < 34: continue
            c, s = cos(radians(a)), sin(radians(a)); r = (abs(c / rx) ** 2.5 + abs(s / rz) ** 2.5) ** (-1 / 2.5)
            h = y1 - y0
            e = plate([(-.35, -.9), (.45, -.3), (.75, h * .4), (.5, h * .85), (.16, h + 1.9 + (k % 2) * .9), (.02, h + .5), (-.35, h + .2)], .42)
            parts[f'h_{name}claw{k}'] = f'{e} | move({f(r)},{f(y0)},0) | rot(0,{f(-a)},0) | move({f(cx)},0,{f(cz)})'
            parts[f'g_{name}lamp{k}'] = f'box(.1,{f(h * .4)},.16) | move({f(r + .74)},{f(y0 + h * .45)},0) | rot(0,{f(-a)},0) | move({f(cx)},0,{f(cz)})'
        parts[f'h_{name}keel'] = f'loft([(0,{ellipse(rx * .72, rz * .72)}),(1.2,{ellipse(rx * .5, rz * .42)}),(2.8,{ellipse(.5, .55)}),(6.4,{ellipse(.04, .04)})], segs=8) | rot(90,0,0) | move({f(cx)},{f(y0 - .1)},{f(cz)})'
        parts[f't_{name}collar'] = f'loft([(0,{ellipse(rx * .9, rz * .9)}),(.7,{ellipse(rx * .7, rz * .7)})], segs=8) | rot(90,0,0) | move({f(cx)},{f(y0 + .1)},{f(cz)})'
    return parts

def stationcage():
    """Three great claws under the drum, closing round the reactor like the mouth of a bell, with a collar where they grow."""
    claws = [(11.4, -2.4), (11.8, -5.5), (11.4, -9.0), (10.0, -12.6), (7.4, -15.8), (3.4, -18.6), (.9, -19.4)]
    width = [2.0, 1.7, 1.5, 1.25, 1.0, .6, .12]
    inner = [(x - w, y + (w * .25)) for (x, y), w in zip(claws, width)]
    parts = {}
    for k, a in enumerate([60, 180, 300]):
        parts[f'h_claw{k}'] = plate(claws + inner[::-1], .9) + f' | rot(0,{a},0)'
        parts[f't_vein{k}'] = hose([(x + .12, y, 0) for x, y in claws[:-1]], .26) + f' | rot(0,{a},0)'
        parts[f'g_claw{k}'] = hose([(x + .05, y, 0) for x, y in inner[1:-1]], .1) + f' | rot(0,{a},0)'
        for j, (x, y) in enumerate(claws[1:5]): parts[f't_barb{k}{j}'] = f'cone(.4,.03,{f(2.2 - j * .3)},segs=5) | rot(0,90,0) | rot(0,0,-{30 + j * 12}) | move{P(x + .9, y - .5, 0)} | rot(0,{a},0)'
    for k in range(12): parts[f'h_tooth{k}'] = f'cone(.55,.04,{f(3.4 if k % 2 else 2.0)},segs=5) | rot(90,0,0) | move(6.6,{f(-4.3 - (1.7 if k % 2 else 1.0))},0) | rot(0,{k * 30 + 15},0)'
    return parts

# ---- Other hulls ------------------------------------------------------------------------------------------------------------
class Hub:
    """Another rounded module, its edge found the same way as High Station's."""
    def __init__(self, rx, rz): self.rx, self.rz = rx, rz
    def rim(self, a):
        c, s = sin(radians(a)), -cos(radians(a)); r = (abs(c / self.rx) ** POWER + abs(s / self.rz) ** POWER) ** (-1 / POWER)
        return c * r, s * r, r
    def half_width(self, z): return self.rx * max(0, 1 - abs(z / self.rz) ** POWER) ** (1 / POWER)
def curl(pts, w0, w1, t):
    """A tapering rib that follows points in a plane across z, `t` thick: the outline steps in from the points towards their left."""
    left = []
    for k, (x, y) in enumerate(pts):
        (x0, y0), (x1, y1) = pts[max(0, k - 1)], pts[min(len(pts) - 1, k + 1)]; d = ((x1 - x0) ** 2 + (y1 - y0) ** 2) ** .5 or 1
        w = w0 + (w1 - w0) * (k / (len(pts) - 1)) ** 1.4; left.append((x - (y1 - y0) / d * w, y + (x1 - x0) / d * w))
    return plate(pts + left[::-1], t)
def smooth(pts, n=4):
    """Points along a smooth curve through `pts`."""
    out, P_ = [], [pts[0], *pts, pts[-1]]
    for k in range(1, len(P_) - 2):
        a, b, c, d = P_[k - 1:k + 3]
        for j in range(n):
            t = j / n; out.append(tuple(.5 * (2 * q + (r_ - p_) * t + (2 * p_ - 5 * q + 4 * r_ - s_) * t * t + (3 * q - p_ - 3 * r_ + s_) * t ** 3) for p_, q, r_, s_ in zip(a, b, c, d)))
    return out + [pts[-1]]
def horn(pts, r0, r1, n=6, steps=3):
    """A round horn that tapers along a curve: a chain of short cones with a ball at each bend."""
    q = smooth(pts, steps); m = len(q) - 1; e = []
    for k in range(m):
        (x, y, z), (x1, y1, z1) = q[k], q[k + 1]; a, b = r0 + (r1 - r0) * k / m, r0 + (r1 - r0) * (k + 1) / m
        l = ((x1 - x) ** 2 + (y1 - y) ** 2 + (z1 - z) ** 2) ** .5; pitch, yaw = -degrees(atan2(y1 - y, ((x1 - x) ** 2 + (z1 - z) ** 2) ** .5)), degrees(atan2(x1 - x, z1 - z))
        e.append(f'cone({f(a)},{f(b)},{f(l * 1.06)},segs={n}) | move(0,0,{f(l / 2)}) | rot({f(pitch)},{f(yaw)},0) | move{P(x, y, z)}')
    return e
def horns(parts, name, pts, r0, r1, n=6, steps=3, tail=''):
    for k, e in enumerate(horn(pts, r0, r1, n, steps)): parts[f'{name}_{k}'] = e + tail

def knuckle(parts, name, rx, ry, w, n, at, gaps=(), tail=''):
    """An upright ring built of separate blocks, so that only the ring is solid and not the hole in it."""
    for k in range(n):
        if k in gaps: continue
        a = 360 / n * k; l = 6.2832 * (rx + ry) / 2 / n
        parts[f'{name}{k}'] = f'box({f(w * 1.3)},{f(l * 1.12)},{f(w * 1.8)}) | bevel(all,{f(w * .28)}) | rot(0,0,{f(a)}) | move{P(at[0] + rx * cos(radians(a)), at[1] + ry * sin(radians(a)), at[2])}{tail}'

# ---- The brood ark: a beast in open space, set about the middle of its hold (0, 0, 432), 26 by 23.6 units ----------------------------
ARK = Hub(26, 23.6)
def arkshell():
    """Its carapace: plates lapped along the back like a woodlouse's, spines down the ridge, and ribs clasping its flanks."""
    parts = {}
    for k, z in enumerate([19, 14.5, 9.8, 5, 0, -5, -9.8, -14.2, -18]):
        w = min(ARK.half_width(z) * .62, 15) if abs(z) < 12 else 7.6
        parts[f'h_back{k}'] = scale_plate(w, 4.4, 4.6, (0, 5.3 - abs(z + 2) * .13, z), 9)
        for side in (-1, 1):
            if abs(z) < 12: parts[f'h_side{"lr"[side > 0]}{k}'] = scale_plate(5.2, 2.6, 4.2, (side * ARK.half_width(z) * .74, 3.6, z + .8), 7)
    for k, (z, h) in enumerate([(17, 3.4), (12.5, 5.2), (8, 7.4), (3.2, 9.4), (-1.8, 10.2), (-6.6, 8.6), (-11.4, 6.2), (-15.6, 4.2)]):
        y = 8.4 - abs(z + 2) * .12
        parts[f'h_spine{k}'] = plate([(-1.6, y - 1), (-1.3, y + h * .34), (-.1, y + h * .72), (2.6, y + h), (1.2, y + h * .62), (1.0, y + h * .28), (1.9, y - 1)], .62) + f' | rot(0,-90,0) | move(0,0,{f(z)})'
    ribs = [20, 33, 46, 60, 78, 97, 115, 132, 150, 167]
    for k, a in enumerate(ribs):
        r = ARK.rim(a)[2]; long = 1 + .18 * sin(k * 1.9)
        pts = smooth([(-4.5, 7.6), (-.6, 6.6), (2.0, 3.6), (2.5, -.4), (1.4, -4.6), (-1.6, -8.4 * long), (-5.6, -11.2 * long)])
        parts[f'h_rib{k}'] = outward(curl(pts, -1.3, -.06, .95), a, r) + both
        parts[f'h_thorn{k}'] = outward('cone(.55,.03,3.4,segs=5) | rot(0,90,0) | rot(0,0,24) | move(3.6,2.2,0)', a, r) + both
        if k < 9 and k not in (0, 4):
            mid = (a + ribs[k + 1]) / 2; q = ARK.rim(mid)[2]
            parts[f'g_sac{k}'] = outward(ball(.75, 1.5, 1.35, (.1, -.6, 0), 10), mid, q) + both
            parts[f't_vein{k}'] = outward(hose([(.35, 3.6, .2), (.95, 1.0, .5), (.8, -1.6, .2), (.2, -3.2, 0)], .22), mid, q) + both
    return parts

def arkmaw():
    """The head: jaws gaping round the way in, teeth, and rows of eyes."""
    parts = {}
    parts['h_brow'] = 'sphere(1, segs=16) | scale(9.5,4.6,6.2) | cut(box(30,10,30) | move(0,-5.6,0)) | cut(sphere(1, segs=14) | scale(6.4,4.4,8) | move(0,-.6,-4.5)) | rot(-7,0,0) | move(0,2.4,-23.2)'
    horns(parts, 'h_jaw', [(8.2, 1.2, -21.5), (9.8, 1.6, -27), (8.4, .4, -32.5), (4.6, -1.0, -36.2)], 1.75, .05, 7, 3, both)
    horns(parts, 'h_low', [(6.4, -4.4, -21), (7.2, -5.4, -26), (5.6, -5.4, -30.5), (2.8, -4.2, -33.4)], 1.35, .05, 7, 3, both)
    horns(parts, 'h_horn', [(6.0, 6.0, -21), (9.4, 9.6, -24), (11.4, 14.2, -24.4), (11.0, 18.6, -22.0)], 1.25, .04, 6, 3, both)
    horns(parts, 'h_horn2', [(10.8, 4.4, -20), (15.2, 6.6, -23.4), (18.4, 10.2, -24.4)], .95, .04, 6, 3, both)
    for k in range(11):
        a = radians(-25 + k * 23); x, y = 4.3 * cos(a), -.3 + 3.5 * sin(a); long = [2.6, 1.9, 2.9, 2.2, 3.4, 2.4, 3.1, 2.0, 2.7, 1.9, 2.5][k]
        parts[f't_tooth{k}'] = f'cone(.42,.03,{f(long)},segs=5) | move(0,0,{f(long / 2)}) | rot(0,180,0) | rot({f(-18 * sin(a))},{f(14 * cos(a))},0) | move{P(x, y, -23.6)}'
    knuckle(parts, 'h_lip', 4.7, 4.0, .78, 18, (0, -.3, -23.5))
    for k, (x, y, z, r) in enumerate([(5.6, 4.0, -27.4, .62), (7.0, 3.7, -25.9, .5), (4.4, 5.2, -26.6, .42), (8.3, 3.5, -24.0, .4), (6.2, 5.3, -24.9, .34), (3.2, 5.9, -25.5, .3)]): parts[f'g_eye{k}'] = ball(r, r * .8, r, (x, y, z), 10) + both
    return parts

def arklimbs():
    """Ragged wings on opposite quarters, two tails arching round the far gate, and feelers trailing beneath."""
    parts = {}
    def wing(name, side, root, fingers):
        tips = []
        for k, (x, y, z) in enumerate(fingers):
            rx, ry, rz = root[0] - .5, root[1], root[2] + k * 2.6
            horns(parts, f'h_{name}{k}', [(side * rx, ry, rz), (side * (rx * .55 + x * .45), ry + y * .75, rz * .5 + z * .5 - 1.4), (side * x, y + ry, z)], 1.0 - k * .1, .05, 6, 4)
            tips.append((x, y + ry, z, rx, ry, rz))
        for k in range(len(tips) - 1):
            # A sheet of skin between two fingers, scalloped along its trailing edge, in strips so that it can sag.
            (x, y, z, rx, ry, rz), (x2, y2, z2, rx2, ry2, rz2) = tips[k], tips[k + 1]
            at = lambda t, u: ((rx + (x - rx) * t) * (1 - u) + (rx2 + (x2 - rx2) * t) * u, (ry + (y - ry) * (1 - (1 - t) ** 1.7)) * (1 - u) + (ry2 + (y2 - ry2) * (1 - (1 - t) ** 1.7)) * u - .5 * sin(3.14 * u), (rz + (z - rz) * t) * (1 - u) + (rz2 + (z2 - rz2) * t) * u)
            for j in range(4):
                t0, t1 = j * .21, (j + 1) * .21 - (.0 if j < 3 else .07)
                if (k + j * 2) % 7 == 5: continue
                q = [at(t0, 0), at(t1, 0), at(t1 - .05, .5), at(t1, 1), at(t0, 1)]
                flat = [(side * a, c) for a, _, c in q]; h = sum(b for _, b, _ in q) / 5; tilt = degrees(atan2(q[1][1] - q[0][1], q[1][0] - q[0][0]))
                cx, cz = sum(a for a, _ in flat) / 5, sum(c for _, c in flat) / 5
                parts[f'h_{name}skin{k}{j}'] = f'extrude2d([{",".join(P(a - cx, c - cz) for a, c in flat)}], z0=-.12, z1=.12) | rot(90,0,0) | rot(0,0,{f(side * tilt)}) | move{P(cx, h, cz)}'
    wing('wr', 1, (25, .8, 1.5), [(45, 8.5, -1.5), (48, 7.0, 8), (46, 5.2, 16.5), (40, 3.2, 24), (32, 1.4, 29.5)])
    wing('wl', -1, (24.4, .8, -11.5), [(38, 7.6, -23.5), (45, 7.6, -17.5), (48, 6.4, -9.5), (46, 4.6, -1.5), (39, 2.6, 4.2)])
    for side, t in ((1, ''), (-1, 'b')):
        horns(parts, f'h_tail{t}', [(side * 7.5, .4, 21.5), (side * 12.5, 1.2, 28.5), (side * 13.4, 4.6 * (1 if side > 0 else .5), 36), (side * 9.8, 10.6 if side > 0 else 7.4, 40.5), (side * 5.4, 14.4 if side > 0 else 9.6, 39.2)], 2.1, .08, 8, 4)
        parts[f'g_sting{t}'] = ball(.55, .55, .75, (side * 8.2, 12.1 if side > 0 else 8.2, 40.3), 10)
    for k, (x, z, l) in enumerate([(5, -12, 9), (10, -4, 12), (4, 3, 14), (12, 8, 10), (6, 14, 11)]):
        horns(parts, f't_feel{k}', [(x, -5.4, z), (x + 1.6, -5.4 - l * .4, z + 1.2), (x + .4, -5.4 - l * .75, z + 3.4), (x - 1.4, -5.4 - l, z + 6.0)], .42, .04, 5, 3, both)
    return parts

def arkpod():
    """Hooked ribs closing round one of the ark's two pods, which are 6 by 7 units and stand from -0.2 to 3."""
    parts, pod = {}, Hub(6, 7)
    for k, a in enumerate([32, 62, 94, 126, 156]):
        r = pod.rim(a)[2]
        parts[f'h_rib{k}'] = outward(curl(smooth([(-2.2, 5.0), (.1, 4.7), (1.3, 2.8), (1.2, .4), (.2, -2.0), (-2.4, -4.4)]), -.7, -.05, .6), a, r) + both
        if k in (0, 1, 3): parts[f'g_sac{k}'] = outward(ball(.4, .9, .8, (.1, 1.4, 0), 8), a + 15, pod.rim(a + 15)[2]) + both
    horns(parts, 't_feel', [(0, -1.4, 0), (.8, -4.4, 1), (.2, -7.2, 2.6), (-1.6, -9.6, 4.4)], 1.0, .04, 6, 3)
    horns(parts, 'h_hook', [(0, 2.4, 6.6), (0, 3.4, 9.2), (0, 6.6, 10.6), (0, 9.2, 9.6)], .8, .04, 6, 3)
    return parts

def arkegg():
    """An egg adrift: a ribbed teardrop, one unit round, trailing threads."""
    parts = dict(h_egg='loft([' + ','.join(f'({f(y)},{ellipse(r, r, 12)})' for y, r in [(-1.15, .1), (-.95, .45), (-.5, .86), (0, .98), (.5, .8), (.95, .45), (1.35, .16), (1.6, .04)]) + '], segs=12) | rot(-90,0,0)')
    for k in range(6): parts[f'h_rib{k}'] = hose([(.12 * 1, 1.4, 0), (.55, .95, 0), (.9, .45, 0), (1.04, 0, 0), (.92, -.5, 0), (.5, -.98, 0)], .07) + f' | rot(0,{k * 60},0)'
    for k in range(3): parts[f't_thread{k}'] = hose([(.25, -1.0, 0), (.5, -1.6, .1), (.3, -2.2, .3), (.5, -2.8 - k * .3, .2)], .035) + f' | rot(0,{k * 120 + 20},0)'
    return parts

# ---- The ore belt: Omega's refinery, set about (220, 0, 500), 12 by 10 units; plain, dirty, human-style engineering --------------------
MILL = Hub(12, 10)
def lattice(parts, name, a, b, w, n, r=.1, tail=''):
    """An open girder between two points: four long rods and a zigzag of braces."""
    dx, dy, dz = (b[k] - a[k] for k in range(3)); l = (dx * dx + dy * dy + dz * dz) ** .5; pitch, yaw = -degrees(atan2(dy, (dx * dx + dz * dz) ** .5)), degrees(atan2(dx, dz)); w /= 2
    place = f' | move(0,0,{f(l / 2)}) | rot({f(pitch)},{f(yaw)},0) | move{P(*a)}{tail}'
    for k, (x, y) in enumerate([(-w, -w), (w, -w), (w, w), (-w, w)]): parts[f'{name}rail{k}'] = rod(r, l, (x, y, 0), 'z', 5) + place
    for side in range(4):
        zig = [((-w if j % 2 else w), w, -l / 2 + l * j / n) for j in range(n + 1)]
        parts[f'{name}web{side}'] = hose(zig, r * .7) + f' | rot(0,0,{side * 90})' + place

def refinery():
    parts = {}
    for k, a in enumerate([24, 42, 62, 84, 106, 128, 152]):
        r = MILL.rim(a)[2]
        parts[f'h_pylon{k}'] = outward('box(1.1,8.6,.9) | bevel(all,.14) | cut(box(.6,1.6,.5), at=[(.5,2.6,0),(.5,0,0),(.5,-2.6,0)]) | move(.4,.2,0)', a, r) + both
        parts[f't_foot{k}'] = outward('box(2.2,1.0,1.4) | bevel(all,.2) | move(.3,-4.2,0)', a, r) + both
    # Pipes run in bands round the wall, and furnace slits burn between the pylons.
    for j, y in enumerate([-1.5, 2.4]):
        for q, (a0, a1) in enumerate([(26, 154)]): parts[f't_band{j}{q}'] = hose([(x * 1.035, y, z * 1.035) for x, z, _ in (MILL.rim(a) for a in range(a0, a1 + 1, 8))], .26) + both
    for k, a in enumerate([52, 73, 95, 117, 140]): parts[f'g_slit{k}'] = outward(box(.12, .42, 2.4, (.1, .5, 0), 0), a, MILL.rim(a)[2]) + both
    # Smokestacks, cooling towers and a tangle of feed pipes on the roof.
    for k, (x, z, h, w) in enumerate([(-2.6, 1.6, 12.5, 1.0), (.6, 3.4, 15.5, 1.15), (3.6, 1.2, 10.5, .95), (1.2, -.6, 8.0, .75)]):
        parts[f'h_stack{k}'] = f'loft([(0,{ellipse(w * 1.5, w * 1.5, 10)}),({f(h * .16)},{ellipse(w, w, 10)}),({f(h * .86)},{ellipse(w * .78, w * .78, 10)}),({f(h * .9)},{ellipse(w * 1.08, w * 1.08, 10)}),({f(h)},{ellipse(w * 1.0, w * 1.0, 10)})], segs=10) | cut(cyl({f(w * .74)},1.4,segs=10) | move(0,0,{f(h)})) | rot(-90,0,0) | move{P(x, 4.6, z)}'
        parts[f'g_stack{k}'] = rod(w * .72, .1, (x, 4.6 + h - .5, z), 'y', 10)
        for j, t in enumerate([.34, .6]): parts[f't_hoop{k}{j}'] = f'torus({f(w * (.98 - t * .18))},.14,segs=10) | rot(90,0,0) | move{P(x, 4.6 + h * t, z)}'
        parts[f't_ladder{k}'] = box(.12, h * .84, .4, (x + w * 1.02, 4.6 + h * .45, z), 0)
    for k, (x, z, w) in enumerate([(-7.0, 1.8, 2.3), (-5.4, -3.4, 1.8)]):
        h = w * 2.1
        parts[f'h_cool{k}'] = f'loft([(0,{ellipse(w, w, 14)}),({f(h * .35)},{ellipse(w * .74, w * .74, 14)}),({f(h * .68)},{ellipse(w * .62, w * .62, 14)}),({f(h)},{ellipse(w * .74, w * .74, 14)})], segs=14) | cut(cyl({f(w * .58)},2.2,segs=14) | move(0,0,{f(h)})) | rot(-90,0,0) | move{P(x, 3.9, z)}'
    for k, pts in enumerate([[(-5.6, 5.4, 1.6), (-4.2, 6.8, 1.6), (-3.0, 6.4, 1.6)], [(-4, 5.2, -3), (-1.6, 6.6, -2.4), (.8, 6.4, -1)], [(.9, 7.4, 2.8), (2.2, 8.4, 2.0), (3.4, 7.6, 1.4)], [(4.4, 5.6, 1.6), (7.2, 6.0, 3.6), (9.2, 3.6, 5.2)], [(4.2, 5.4, .4), (7.4, 5.4, -2.6), (9.4, 3.4, -4.6)]]): parts[f't_feed{k}'] = hose(smooth(pts, 3), .34)
    # The ore hopper on the belt side: a great square funnel, its teeth turning, with a chute into the wall.
    parts['h_hopper'] = 'loft([(0,[(-1.1,-1.1),(1.1,-1.1),(1.1,1.1),(-1.1,1.1)]),(2.0,[(-1.3,-1.3),(1.3,-1.3),(1.3,1.3),(-1.3,1.3)]),(6.2,[(-3.6,-3.6),(3.6,-3.6),(3.6,3.6),(-3.6,3.6)]),(7.4,[(-3.6,-3.6),(3.6,-3.6),(3.6,3.6),(-3.6,3.6)])], segs=4) | cut(loft([(3,[(-1,-1),(1,-1),(1,1),(-1,1)]),(7.6,[(-3.2,-3.2),(3.2,-3.2),(3.2,3.2),(-3.2,3.2)])], segs=4)) | rot(-90,0,0) | move(-17.2,-1.8,1)'
    parts['h_chute'] = 'box(5.4,1.9,2.2) | bevel(all,.25) | rot(0,0,-14) | move(-13.8,-1.6,1)'
    parts['g_hopper'] = box(2.4, .1, 2.4, (-17.2, 1.7, 1), 0)
    for k in range(4): parts[f't_jaw{k}'] = f'cyl(.5,6.2,segs=6,axis=x) | move(0,0,{f(-2.1 + k * 1.4)}) | move(-17.2,3.6,1)'
    for k, (dx, dz) in enumerate([(-3.4, -3.4), (3.4, -3.4), (3.4, 3.4), (-3.4, 3.4)]): parts[f't_leg{k}'] = hose([(-17.2 + dx, 3.4, 1 + dz), (-17.2 + dx * .7, -2.2, 1 + dz * .7), (-13 + dx * .2, -3.4, 1 + dz * .4)], .22)
    # A crane reaching out over the loading side, a plate for the high station on its hook.
    parts['h_tower'] = 'box(2.0,7.0,2.0) | bevel(all,.2) | cut(box(2.4,1.2,1.0), at=[(0,2,0),(0,0,0),(0,-2,0)]) | move(8.6,6.4,4.4)'
    lattice(parts, 't_boom', (6.0, 10.4, 3.0), (24.5, 13.6, 13.4), 1.3, 14, .12)
    parts['h_cab'] = 'box(2.4,1.8,2.2) | bevel(all,.3) | move(9.6,10.4,5.0)'; parts['g_cab'] = box(1.6, .5, .1, (9.6, 10.6, 3.86), 0)
    parts['h_counter'] = 'box(2.6,2.2,2.2) | bevel(all,.2) | rot(0,-60,0) | move(5.2,10.0,2.6)'
    parts['t_cable'] = rod(.09, 8.0, (22.8, 9.4, 12.5), 'y', 5); parts['h_load'] = 'box(5.6,.5,4.2) | bevel(all,.14) | cut(box(4.4,.2,.2), at=[(0,.25,-1),(0,.25,1)]) | rot(8,20,5) | move(22.8,5.2,12.5)'
    # Slag runs out underneath.
    for k, (x, z) in enumerate([(-4.4, -2), (0, 3), (4.6, -1.4)]):
        parts[f'h_spout{k}'] = f'loft([(0,{ellipse(1.5, 1.5)}),(2.2,{ellipse(.95, .95)}),(4.2,{ellipse(1.15, 1.15)})], segs=8) | cut(cyl(.8,2.4,segs=8) | move(0,0,4.2)) | rot(90,0,0) | move{P(x, -3.2, z)}'
        parts[f'g_spout{k}'] = rod(.78, .1, (x, -6.4, z), 'y', 8)
        parts[f'g_drip{k}'] = f'cone(.34,.05,{f(3.2 + k * .8)},segs=6) | rot(90,0,0) | move{P(x, -8.2 - k * .4, z)}'
    # The loading door: two slabs and a lintel with chevrons, floodlit.
    parts['h_jamb'] = 'box(1.3,5.6,2.6) | bevel(all,.2) | cut(box(.5,4.2,.4), at=[(0,0,-1.3)]) | move(3.5,-.2,-10.6)' + both
    parts['h_lintel'] = 'box(9.6,1.5,3.0) | bevel(all,.25) | cut(box(.5,1.6,.4) | rot(0,0,30), at=[(-3,0,-1.5),(-1.5,0,-1.5),(0,0,-1.5),(1.5,0,-1.5),(3,0,-1.5)]) | move(0,3.2,-10.6)'
    parts['g_flood'] = box(1.0, .2, .2, (1.8, 2.34, -11.7), 0) + both; parts['g_jamb'] = box(.1, 3.8, .22, (2.82, -.2, -11.4), 0) + both
    return parts

def drillrig():
    """A derrick standing on a rock round its drill head, which hangs at the middle; the legs run down into the stone."""
    parts = {}
    for k, (x, z) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)]):
        parts[f'h_leg{k}'] = hose([(x * .5, 5.2, z * .5), (x * .95, 2.2, z * .95), (x * 1.35, -.6, z * 1.35), (x * 1.6, -3.6, z * 1.6)], .11)
        parts[f'h_shoe{k}'] = f'box(.95,.7,.95) | bevel(all,.14) | move{P(x * 1.5, -2.5, z * 1.5)}'
        parts[f't_brace{k}'] = hose([(x * .9, 2.4, z * .9), (-z * .72, 3.6, x * .72)], .07)
    # Each frame is four bars, not a plate with a hole, so shots pass between the legs.
    for k, (y, w) in enumerate([(2.3, 1.9), (3.7, 1.4)]):
        for side in range(4): parts[f't_frame{k}{side}'] = f'box({f(w)},.18,.18) | move(0,{f(y)},{f(w / 2)}) | rot(0,{side * 90},0)'
    parts['h_crown'] = 'box(1.7,.9,1.7) | bevel(all,.2) | move(0,5.5,0)'; parts['t_mast'] = rod(.1, 3.0, (.4, 7.2, .4), 'y', 5); parts['t_string'] = rod(.16, 3.2, (0, 3.5, 0), 'y', 6)
    parts['h_pad'] = f'loft([(0,{ellipse(.45, .45)}),(.7,{ellipse(.55, .55)}),(1.5,{ellipse(1.25, 1.25)}),(2.6,{ellipse(1.6, 1.6)})], segs=8) | rot(90,0,0) | move(0,-.34,0)'
    parts['t_drill'] = 'cone(.5,.9,3,segs=8) | rot(-90,0,0) | move(0,-3.6,0)'
    parts['h_motor'] = 'cyl(.5,1.8,segs=10,axis=x) | bevel(all,.08) | move(0,6.2,0)'; parts['g_lamp'] = box(1.75, .18, .5, (0, 5.5, 0), 0); parts['g_top'] = ball(.16, .16, .16, (.4, 8.7, .4), 6)
    parts['h_tank'] = 'cyl(.45,1.5,segs=10,axis=y) | bevel(all,.12) | move(1.5,-1.9,0)'; parts['t_line'] = hose([(1.5, -1.2, 0), (1.3, -1.0, .1), (.5, -1.3, .1)], .1)
    return parts

def breaker():
    """The rock breaker: six claws hung from a hub, closed on an asteroid that has begun to crack and glow. Set about its rock."""
    parts = {}
    for k in range(6):
        arm = [(1.6, 8.4), (4.0, 7.0), (4.9, 3.6), (4.6, -.2), (3.3, -2.9), (1.5, -4.1)]
        parts[f'h_claw{k}'] = curl(smooth(arm), -1.25, -.05, 1.0) + f' | rot(0,{k * 60 + 30},0)'
        parts[f't_ram{k}'] = hose([(1.4, 10.2, 0), (3.4, 8.8, 0), (4.8, 6.0, 0)], .24) + f' | rot(0,{k * 60 + 30},0)'
        parts[f'h_knuckle{k}'] = f'cyl(.8,1.7,segs=8,axis=z) | bevel(all,.12) | move(3.9,7.0,0) | rot(0,{k * 60 + 30},0)'
        parts[f'g_bite{k}'] = hose([(x - .75, y, 0) for x, y in smooth(arm)[9:17]], .12) + f' | rot(0,{k * 60 + 30},0)'
    parts['h_hub'] = f'loft([(0,{ellipse(1.6, 1.6, 12)}),(1.0,{ellipse(2.3, 2.3, 12)}),(2.8,{ellipse(2.3, 2.3, 12)}),(4.2,{ellipse(1.2, 1.2, 12)}),(8.6,{ellipse(.9, .9, 12)})], segs=12) | rot(-90,0,0) | move(0,7.4,0)'
    parts['g_hub'] = f'torus(2.32,.14,segs=14) | rot(90,0,0) | move(0,9.4,0)'
    lattice(parts, 't_jib', (-11, 16.6, -2), (12, 16.6, 2), 1.2, 16, .11)
    parts['h_counter'] = 'box(2.6,2.4,2.6) | bevel(all,.3) | move(-10.4,16.4,-1.9)'; parts['h_head'] = 'box(2.6,1.8,2.6) | bevel(all,.3) | move(0,16.8,0)'; parts['g_jib'] = ball(.2, .2, .2, (12, 17.5, 2), 6)
    for k, (a, h) in enumerate([(0, .2), (35, -.8), (80, .9), (140, -.3), (200, .6), (250, -.9), (300, .1)]): parts[f'g_crack{k}'] = f'box(.6,.2,3.0) | move(2.75,{f(h)},0) | rot({f(h * 30)},{a},{f(h * 14)})'
    return parts

def outpost():
    """Masts, braces, a dish and solar sails for a small module 5 by 6 units, standing from 0 to 3."""
    parts, pod = {}, Hub(5, 6)
    for k, a in enumerate([32, 64, 98, 130, 160]):
        parts[f'h_post{k}'] = outward('box(.7,5.0,.6) | bevel(all,.12) | cut(box(.5,1.2,.3), at=[(.3,1.2,0),(.3,-1.2,0)]) | move(.2,1.3,0)', a, pod.rim(a)[2]) + both
        if k % 2: parts[f'g_post{k}'] = outward(box(.08, 1.8, .14, (.58, 1.3, 0), 0), a, pod.rim(a)[2]) + both
    parts['t_belt'] = hose([(x * 1.06, 2.5, z * 1.06) for x, z, _ in (pod.rim(a) for a in range(30, 164, 12))], .16) + both
    parts['t_mast'] = f'cone(.4,.08,9,segs=6) | rot(-90,0,0) | move(1.2,8.0,2.0)'
    for k, (y, w) in enumerate([(6.6, 1.5), (8.4, 1.1), (10.2, .7)]): parts[f't_yard{k}'] = rod(.07, w * 2, (1.2, y, 2.0), 'x', 5)
    parts['g_mast'] = ball(.18, .18, .18, (1.2, 12.6, 2.0), 6)
    parts['h_dish'] = 'cone(.3,2.3,1.1,segs=16) | cut(cone(.1,2.1,1.0,segs=16) | move(0,0,.16)) | rot(-40,-30,0) | move(-2.0,5.6,-1.2)'; parts['t_horn'] = 'cone(.14,.04,2.0,segs=5) | move(0,0,1.2) | rot(-40,-30,0) | move(-2.0,5.6,-1.2)'; parts['t_stand'] = rod(.22, 2.4, (-2.0, 4.4, -1.0), 'y', 6)
    for side, t in ((1, 'r'), (-1, 'l')):
        parts[f't_arm{t}'] = rod(.18, 9, (side * 9.6, 1.4, 1.5), 'x', 6)
        for k in range(3): parts[f'h_sail{t}{k}'] = f'box(2.3,.16,5.6) | cut(box(.12,.4,5.0), at=[(-.5,.1,0),(.5,.1,0)]) | rot(0,0,{side * 14}) | move{P(side * (7.8 + k * 2.6), 1.4, 1.5)}'
    parts['h_keel'] = f'loft([(0,{ellipse(3.2, 3.8)}),(1.0,{ellipse(1.8, 2.0)}),(3.2,{ellipse(.7, .7)}),(6.4,{ellipse(.06, .06)})], segs=8) | rot(90,0,0) | move(0,-1.0,0)'
    return parts

# ---- The dust veil: things the Choir left standing in the dark ------------------------------------------------------------------------
def fork(parts, t='', heights=(17, 17), w=1.5):
    """One colossal tuning fork, its prongs either side of the origin and its stem below: a gate eighty units clear across."""
    for side, h, n in ((1, heights[0], 'r'), (-1, heights[1], 'l')):
        n += t
        prong = smooth([(1.1, -10.6), (4.4, -9.8), (7.2, -7.2), (8.3, -3.2), (8.3, 1.0)], 3)
        parts[f'h_bow{n}'] = plate([(side * x, y) for x, y in prong + [(x + w * (1 + .25 * sin(k * .4)), y - w * (1 - k / len(prong))) for k, (x, y) in enumerate(prong)][::-1]], 2.3)
        # The prong itself, a tall tapering blade with a groove down each face and blocks set up its outer edge.
        top = h if heights[0] == heights[1] or h == max(heights) else h * .55
        parts[f'h_prong{n}'] = f'loft([(0.6,[(-.85,-1.25),(.85,-1.0),(.85,1.0),(-.85,1.25)]),({f(top * .55)},[(-.7,-1.0),(.75,-.8),(.75,.8),(-.7,1.0)]),({f(top)},[(-.42,-.6),(.5,-.5),(.5,.5),(-.42,.6)])], segs=4) | cut(box(.5,{f(top * 1.5)},.5) | rot(90,0,0) | move(-.9,0,{f(top * .5 + 1)})) | rot(-90,0,0)' + (' | rot(0,180,0)' if side < 0 else '') + f' | move({f(side * 9.2)},0,0)'
        for k in range(int(top / 2.1)):
            y = 1.4 + k * 2.1; parts[f't_rib{n}{k}'] = f'box(.9,.7,{f(2.3 - k * .13)}) | bevel(all,.14) | move({f(side * (10.0 - k * .05))},{f(y)},0)'
            if k % 2 == 0 and y < top - 2: parts[f'g_rune{n}{k}'] = box(.1, 1.3, .34, (side * 8.28, y + 1.0, 0), 0)
        if top == h: parts[f'h_tip{n}'] = f'cone(.62,.04,4.4,segs=4) | rot(-90,0,0) | rot(0,0,{f(side * 7)}) | move({f(side * 9.1)},{f(top + 2.0)},0)'
        else:
            # Snapped: a ragged stump, and the rest of the blade turning slowly away from it.
            for j, (dx, dz, l, lean) in enumerate([(.2, .5, 2.2, 8), (-.3, -.4, 1.5, -10), (.3, -.1, 1.0, 16)]): parts[f'h_shard{n}{j}'] = f'cone(.42,.03,{l},segs=4) | rot(-90,0,{lean}) | move({f(side * 9.2 + dx)},{f(top + l * .42)},{dz})'
            parts[f'h_lost{n}'] = f'loft([(-3.2,[(-.1,-.2),(.4,-.5),(.3,.6),(-.5,.2)]),(-2.2,[(-.6,-.9),(.7,-.7),(.7,.7),(-.6,.9)]),(3.0,[(-.42,-.6),(.5,-.5),(.5,.5),(-.42,.6)]),(5.6,[(-.04,-.05),(.04,-.05),(.04,.05),(-.04,.05)])], segs=4) | rot(-90,0,0) | rot(24,10,{f(side * -38)}) | move({f(side * 13.2)},{f(top + 5.4)},2.2)'
    parts['h_heel' + t] = f'loft([(0,{ellipse(2.5, 1.9)}),(2.2,{ellipse(1.7, 1.5)}),(5,{ellipse(1.1, 1.0)}),(10,{ellipse(.8, .8)}),(16,{ellipse(.05, .05)})], segs=8) | rot(90,0,0) | move(0,-9.4,0)'
    for k, y in enumerate([-12.6, -14.4, -16.0]): parts[f't_band{t}{k}'] = rod(1.65 - k * .22, .5, (0, y, 0), 'y', 10)
    parts['g_heart' + t] = ball(.5, .9, 1.25, (0, -10.4, 0), 10)

def veilfork():
    parts = {}; fork(parts); return parts
def veilforkbroken():
    parts = {}; fork(parts, heights=(19, 15)); return parts

def veilbuoy():
    """A buoy: four thorned claws standing round an open heart, a tuning fork above and a pendulum below."""
    parts = {}
    for k in range(4):
        turn = f' | rot(0,{k * 90 + 45},0)'
        parts[f'h_claw{k}'] = curl(smooth([(.35, 3.0), (1.7, 2.5), (2.4, 1.0), (2.4, -.6), (1.7, -1.9), (.4, -2.5)]), -.42, -.3, .5) + turn
        parts[f't_thorn{k}'] = f'cone(.24,.02,1.5,segs=5) | rot(0,90,0) | rot(0,0,26) | move(2.9,.9,0)' + turn
        parts[f'g_vein{k}'] = hose([(1.92, 1.0, 0), (1.96, .2, 0), (1.94, -.6, 0)], .07) + turn
    for side in (1, -1): parts[f'h_tine{"lr"[side > 0]}'] = f'box(.34,3.6,.5) | bevel(all,.08) | move({f(side * .75)},5.6,0)'; parts[f'h_tip{"lr"[side > 0]}'] = f'cone(.26,.02,1.3,segs=4) | rot(-90,0,0) | move({f(side * .75)},8.0,0)'
    parts['h_yoke'] = plate([(-.95, 4.2), (-.95, 3.5), (-.4, 2.9), (.4, 2.9), (.95, 3.5), (.95, 4.2), (.55, 4.2), (.35, 3.8), (-.35, 3.8), (-.55, 4.2)], .56)
    parts['t_rod'] = rod(.12, 3.4, (0, -4.1, 0), 'y', 6); parts['h_bob'] = f'loft([(0,{ellipse(.2, .2)}),(.7,{ellipse(.75, .75)}),(1.4,{ellipse(.6, .6)}),(3.6,{ellipse(.03, .03)})], segs=8) | rot(90,0,0) | move(0,-5.4,0)'
    parts['g_bob'] = rod(.79, .14, (0, -6.1, 0), 'y', 8)
    return parts

def veilshrine():
    """The waystation's shell: a crown of leaning spires over a module 5 by 6 units standing from 0 to 3, buttressed, with a spike below."""
    parts, pod = {}, Hub(5, 6)
    for k, (a, h) in enumerate([(34, 4.4), (58, 6.4), (84, 8.6), (110, 10.8), (136, 8.4), (160, 12.6)]):
        r = pod.rim(a)[2]
        parts[f'h_spire{k}'] = outward(plate([(-.2, 3.6), (.3, -1.0), (-.4, -3.2), (.9, -2.0), (1.5, .4), (1.2, 3.2), (.2, h * .75), (-1.5, h + 2.0), (-.9, h * .62)], .85), a, r) + both
        parts[f't_butt{k}'] = outward(curl(smooth([(.6, 4.6), (2.0, 3.4), (2.6, 1.0), (2.2, -1.6), (.8, -3.4)]), -.3, -.1, .3), a + 9, pod.rim(a + 9)[2]) + both
        if k % 2: parts[f'g_lancet{k}'] = outward('box(.08,1.7,.4) | move(.22,1.7,0)', a - 12, pod.rim(a - 12)[2]) + both
    parts['h_root'] = f'loft([(0,{ellipse(4.2, 5.0)}),(1.4,{ellipse(2.4, 2.9)}),(4.6,{ellipse(1.0, 1.0)}),(11,{ellipse(.04, .04)})], segs=8) | rot(90,0,0) | move(0,-.6,0)'
    for k in range(3): parts[f't_collar{k}'] = rod([2.6, 1.75, 1.2][k], .4, (0, [-2.0, -3.5, -5.2][k], 0), 'y', 10)
    parts['h_arch'] = plate([(.8, 2.7), (.95, 3.3), (0, 5.0), (0, 6.8), (1.0, 5.2), (1.9, 3.6), (1.7, 2.0), (1.5, 0), (1.15, -.4), (1.05, 1.2)], 1.2) + ' | move(0,0,-6.2)' + both
    parts['g_arch'] = 'box(.1,.9,.1) | move(0,5.4,-6.84)'
    return parts

# ---- The trophy field: the dead, and what holds them -------------------------------------------------------------------------------------
def wreckbody():
    """The great wreck's flesh: built round a hull 12 by 10 units, standing from -4 to 5.6 about (0, 0, 400). Once a whale of a ship;
    its back is broken, its ribs are bare astern, and its split prow reaches past the dock."""
    parts = {}
    # Two horns of the prow either side of the dock, plated, snapped at different lengths.
    parts['h_prowr'] = body((-27, 9.2, .4, .12, .15), (-22, 10.8, .6, 1.1, 1.5), (-15, 11.0, .6, 1.9, 2.8), (-8, 10.4, .6, 2.3, 3.8), (0, 10.8, .6, 1.8, 4.2), (6, 10.4, .6, .9, 2.8), n=8)
    parts['h_prowl'] = body((-17.5, -10.6, .8, .6, .9), (-15, -11.0, .6, 1.8, 2.6), (-8, -10.4, .6, 2.3, 3.8), (0, -10.8, .6, 1.8, 4.2), (6, -10.4, .6, .9, 2.8), n=8) + ''.join(f' | cut(box(1.6,2,2.4) | rot(20,{a},40) | move{P(x, y, -17.4)})' for a, x, y in [(10, -10.2, 1.8), (60, -11.6, .2)])
    for k, (x, y, l) in enumerate([(-10.4, 1.5, 3.2), (-11.4, .6, 2.2), (-10.6, -.6, 4.0), (-9.9, .4, 1.8)]): parts[f't_snap{k}'] = f'cyl(.12,{l},segs=5) | rot({8 - k * 6},{k * 9 - 12},0) | move{P(x, y, -17.6 - l * .4)}'
    parts['h_lost'] = body((-26, -13.6, -2.6, .1, .12), (-22.5, -12.6, -1.6, .9, 1.2), (-20.4, -12.0, -.9, 1.1, 1.6), (-19.6, -12.2, -.4, .4, .7), n=8)
    for k, z in enumerate([-13.5, -10.2, -6.9]): parts[f't_band{k}'] = f'box(.5,{f(5.2 + k * 1.2)},1.0) | bevel(all,.12) | move{P(12.9 + (0 if k < 1 else -.1 * k), .6, z)}' + both
    for k in range(5): parts[f'g_port{k}'] = box(.1, .22, .7, (12.7 - abs(k - 2) * .05, 2.2, -4 + k * 1.5), 0)
    # A backbone along the top, then out past the stern over the way on, ribs hanging from it.
    for k in range(17):
        z = -11 + k * 2.6; y = 6.4 - max(0, abs(z - 1) - 8) * .07 + max(0, z - 10) * .16; lost = k in (13,)
        if lost: continue
        parts[f'h_vert{k}'] = f'box({f(1.9 - max(0, k - 9) * .12)},1.3,1.9) | bevel(all,.24) | rot({f(-max(0, k - 8) * 1.6)},0,{[0, 4, -5, 2, 0, -3, 6][k % 7]}) | move{P(0, y, z)}'
        parts[f'h_fin{k}'] = plate([(-.7, .4), (-.2, 2.6 + 1.4 * sin(k * 1.3)), (.9, 3.2 + 1.6 * sin(k * 1.3)), (.7, .4)], .4) + f' | rot(0,-90,0) | move{P(0, y, z)}'
        if z > 11:
            s_ = 1 - (z - 11) * .022
            for side, cutoff in ((1, 7 if k % 4 != 1 else 4), (-1, 7 if k % 3 != 0 else 3)):
                pts = smooth([(.6, y), (4.6 * s_, y + .5), (7.6 * s_, y - 2.6), (8.2 * s_, y - 7.0), (6.6 * s_, y - 11.0), (3.4 * s_, y - 13.2), (1.4 * s_, y - 13.6)])[:cutoff * 4 - 3]
                parts[f'h_rib{k}{"r" if side > 0 else "l"}'] = curl([(side * a, b) for a, b in pts], -.95 * side, -.1 * side, .6) + f' | move(0,0,{f(z)})'
    parts['h_engine'] = body((9.6, 9.4, -1.6, 2.2, 2.2), (12, 9.8, -1.6, 2.5, 2.5), (15, 10.2, -1.8, 1.6, 1.6), (17.4, 10.6, -2.0, 2.4, 2.4), n=10, power=2) + ' | cut(cyl(1.9,2.4,segs=10) | move(10.6,-2,17.6))' + both
    parts['t_engine'] = 'cyl(1.0,1.4,segs=8) | move(10.4,-1.9,16.2)' + both
    # The bridge tower, leaning, its face torn open.
    parts['h_tower'] = 'loft([(0,[(-2.6,-3.4),(2.6,-3.4),(2.2,3.6),(-2.2,3.6)]),(2.6,[(-1.9,-2.2),(1.9,-2.2),(1.6,3.0),(-1.6,3.0)]),(4.4,[(-3.0,-2.5),(3.0,-2.5),(1.8,2.4),(-1.8,2.4)]),(5.6,[(-2.4,-1.7),(2.4,-1.7),(1.4,2.0),(-1.4,2.0)])], segs=4) | cut(box(2.2,2.4,3) | rot(20,30,25) | move(2.8,-1.8,4.8)) | rot(-90,0,0) | rot(4,12,7) | move(-3.4,6.2,-2)'
    parts['t_mast'] = 'cone(.3,.05,7,segs=5) | rot(-90,0,0) | rot(0,0,14) | move(-4.6,14.6,-2)'; parts['t_mast2'] = 'cone(.18,.04,4,segs=5) | rot(-90,0,0) | rot(0,0,-28) | move(-1.8,12.8,-1)'
    parts['g_bridge'] = box(2.4, .16, .1, (-4.4, 10.2, -4.75), 0, (0, 12, 6))
    # The Choir's harpoons, run through it from above, each with its cable going up into the dark.
    for k, (x, z, lean, way, h) in enumerate([(7.4, 5.6, 16, 30, 15), (-7.0, 3.4, 22, -140, 12), (5.0, -6.0, 12, 120, 18)]):
        tail = f' | rot({lean},{way},0) | move{P(x, 2.4, z)}'
        parts[f'h_harpoon{k}'] = f'cone(.75,.5,{h},segs=6) | rot(-90,0,0) | move(0,{f(h / 2)},0)' + tail
        for j in range(3): parts[f't_fluke{k}{j}'] = plate([(.4, h * .62 - j * .0), (2.6, h * .62 + 2.6), (2.2, h * .62 + 3.4), (.4, h * .62 + 2.0)], .34) + f' | rot(0,{j * 120},0)' + tail
        parts[f'g_harpoon{k}'] = rod(.64, .3, (0, h * .9, 0), 'y', 6) + tail
        parts[f't_cable{k}'] = rod(.1, 22, (0, h + 10.6, 0), 'y', 5) + tail
    return parts

def trophyhook():
    """What a trophy hangs from: a crook rising behind a husk 3.6 units round, its lantern over the top, and talons shut on the sides."""
    parts = {}
    horns(parts, 'h_crook', [(0, -5.8, 3.0), (0, -1.0, 5.6), (0, 4.8, 6.4), (0, 10.2, 4.8), (0, 12.6, 1.4), (0, 11.4, -1.6), (0, 9.4, -1.6)], .95, .22, 6, 4)
    for k, a in enumerate([48, 84, 118, 150]):
        parts[f'h_talon{k}'] = f'{curl(smooth([(-1.1, 3.5), (.5, 3.3), (1.2, 1.6), (1.1, -.6), (.1, -2.6), (-2.2, -4.6)]), -.55, -.2, .62)} | move(3.6,0,0) | rot(0,{90 - a},0)' + both
        parts[f't_claw{k}'] = f'cone(.3,.02,1.6,segs=5) | rot(0,90,0) | rot(0,0,30) | move(5.3,1.8,0) | rot(0,{90 - a},0)' + both
    parts['h_boss'] = f'loft([(0,{ellipse(1.9, 1.9)}),(1.2,{ellipse(1.5, 1.5)}),(3.0,{ellipse(.8, .8)}),(8.6,{ellipse(.04, .04)})], segs=8) | rot(90,0,0) | move(0,-3.6,0)'
    parts['t_chain'] = rod(.07, 2.0, (0, 8.4, -1.6), 'y', 5)
    parts['g_lantern'] = ball(.5, .8, .5, (0, 6.8, -1.6), 8)
    for k in range(4): parts[f'h_cage{k}'] = hose([(.15, 7.8, 0), (.75, 7.2, 0), (.75, 6.3, 0), (.1, 5.6, 0)], .09) + f' | rot(0,{k * 90 + 45},0) | move(0,0,-1.6)'
    for k in range(5): parts[f't_spur{k}'] = f'cone(.26,.02,{f(1.5 + .3 * (k % 2))},segs=5) | rot({f(-70 + k * 18)},0,0) | move{P(0, [1.2, 4.0, 6.8, 9.6, 11.8][k], [6.9, 7.2, 7.0, 6.0, 4.0][k])}'
    return parts

def wreckship():
    """A long warship of some other people, thirty units from ram to bells, snapped behind the bridge."""
    parts = {}
    torn = lambda z, way: ''.join(f' | cut(box(1.5,1.7,2.0) | rot({a},{b},{c}) | move{P(x, y, z + way * d)})' for a, b, c, x, y, d in [(20, 30, 10, 1.2, .9, .2), (50, 10, 40, -1.1, .4, 0), (10, 60, 20, .2, -1.0, .3), (35, 20, 70, 1.3, -.7, -.2)])
    stern = ' | rot(0,0,0)'; bow = ' | rot(-9,13,24) | move(1.6,-1.4,1.2)'
    parts['h_stern'] = body((-14, 0, 0, 1.5, 1.3), (-11.5, 0, .1, 2.5, 1.9), (-6, 0, .2, 2.2, 1.8), (-1.5, 0, 0, 1.7, 1.5), n=8) + torn(-1.6, -1)
    parts['h_bow'] = body((2.2, 0, 0, 1.7, 1.5), (6, 0, 0, 1.6, 1.4), (11, 0, -.2, 1.1, .9), (16.5, 0, -.5, .12, .16), n=8) + torn(2.3, 1) + bow
    for k, z in enumerate([-.6, .9, 2.2]): knuckle(parts, f't_hoop{k}', 1.5 - k * .05, 1.3, .16, 10, (k * .3, -k * .25, z), gaps=((1, 2, 6), (4, 5, 8), (0, 7))[k])
    parts['t_keel'] = hose([(0, -.6, -2.4), (.1, -.7, 0), (.9, -1.2, 1.8), (1.8, -2.0, 4)], .24)
    parts['h_bridge'] = body((-9, 0, 2.2, .9, .9), (-6.8, 0, 2.7, 1.0, 1.1), (-4.2, 0, 2.0, .5, .3), n=8)
    parts['h_fin'] = 'extrude2d([(-13.5,1.4),(-15.4,5.4),(-13.2,5.6),(-9.4,1.6)], z0=-.14, z1=.14) | rot(0,-90,0)'
    parts['h_wing'] = 'extrude2d([(1.8,-11.8),(6.6,-15.2),(7.4,-13.4),(5.2,-9.6),(2.0,-6.4)], z0=-.18, z1=.18) | rot(90,0,0) | rot(0,0,-12)'
    parts['h_wingl'] = 'extrude2d([(-1.8,-11.8),(-4.2,-13.6),(-3.7,-12.0),(-4.5,-10.6),(-3.4,-9.4),(-3.6,-8.0),(-2.0,-6.4)], z0=-.18, z1=.18) | rot(90,0,0) | rot(0,0,12)'
    for k, (x, y) in enumerate([(-1.1, -.4), (1.1, -.4), (0, .9)]): parts[f'h_bell{k}'] = f'cone(1.0,.6,1.8,segs=10) | cut(cone(.8,.4,1.4,segs=10) | move(0,0,-.3)) | move{P(x, y, -14.4)}'
    for k, z in enumerate([-10.6, -8.4, -6.2, -4.0]): parts[f't_rib{k}'] = f'box(.3,2.4,.9) | bevel(all,.08) | move{P(2.35 - k * .06, .1, z)}' + both
    for k, z in enumerate([5, 7.6, 10.2]): parts[f't_gun{k}'] = f'cyl(.16,2.6,segs=6) | rot(-8,{k * 14 - 10},0) | move{P(0, 1.6 - k * .2, z)}' + bow
    parts['g_bridge'] = box(1.1, .1, .08, (0, 3.0, -5.86), 0); parts['g_last'] = box(.08, .16, .5, (2.3, .7, -9.5), 0)
    return parts

def wreckray():
    """A broad winged thing that may have been alive, gutted: a spine, long curved wing bones, and what skin is left between them."""
    parts = {}
    parts['h_head'] = body((4.2, 0, 0, 2.2, 1.0), (7.0, 0, .1, 1.8, .9), (9.6, 0, -.2, .9, .4), (10.8, 0, -.3, .1, .1), n=8) + ' | cut(sphere(1,segs=10) | scale(1.2,.5,1.8) | move(0,-.7,9.4))'
    for k in range(13): parts[f'h_vert{k}'] = f'box({f(1.3 - k * .08)},{f(.9 - k * .05)},1.0) | bevel(all,.16) | rot(0,0,{[0, 6, -4, 3][k % 4]}) | move{P(0, .1 - .004 * k * k, 4.0 - k * 1.35)}'
    horns(parts, 't_tail', [(0, -.5, -13), (.6, -.9, -17), (2.2, -.2, -20.5)], .32, .03, 5, 3)
    for side in (1, -1):
        n = 'r' if side > 0 else 'l'
        for k, (z, x, zz, keep) in enumerate([(4.4, 13.5, -2.6, 1), (2.6, 13.0, -5.4, 1), (.6, 11.6, -7.6, .8 if side > 0 else 1), (-1.6, 9.4, -9.2, 1), (-3.8, 6.8, -10.2, .7)]):
            pts = [(0, 0, z), (x * .4, 1.5, z + .8), (x * .78, 1.1, z * .5 + zz * .5 + .6), (x, -1.0, zz)]
            horns(parts, f'h_bone{n}{k}', [(side * a, b, c) for a, b, c in (pts if keep == 1 else pts[:3])], .46 - k * .04, .05, 6, 3)
            if k < 4 and (k + (side > 0)) % 3 != 2:
                z2, x2, zz2 = [(2.6, 13.0, -5.4), (.6, 11.6, -7.6), (-1.6, 9.4, -9.2), (-3.8, 6.8, -10.2)][k]
                a = [(.6, z - .3), (x * .4, z + .6), (x * .7, z * .62 + zz * .38 + .5), (x2 * .62, z2 * .6 + zz2 * .4 - .2), (x2 * .5, z2 + .2), (x2 * .42, z2 - .4), (.6, z2 + .3)]
                parts[f'h_skin{n}{k}'] = f'extrude2d([{",".join(P(side * p, q) for p, q in a)}], z0=-.07, z1=.07) | rot(90,0,0) | move(0,1.05,0) | rot(0,0,{side * 3})'
    for k, z in enumerate([2.4, -.6, -3.6]):
        parts[f't_gut{k}'] = curl(smooth([(.5, 0), (1.9, -.6), (2.1, -2.0), (.9, -3.2)]), -.26, -.05, .26) + f' | move(0,0,{f(z)})' + both
    parts['g_eye'] = ball(.22, .18, .34, (1.35, .5, 7.2), 8) + both
    return parts

STRUCTURES = [stationhull, stationcrown, stationorgan, stationhalo, stationarms, stationpods, stationcage, arkshell, arkmaw, arklimbs, arkpod, arkegg, refinery, drillrig, breaker, outpost,
              veilfork, veilforkbroken, veilbuoy, veilshrine, wreckbody, trophyhook, wreckship, wreckray]
