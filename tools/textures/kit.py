"""Helpers for sculpting surfaces. A tile is a patch of surface lying flat: x to the right, y down the picture, z out of
the wall, 8 units wide unless it says otherwise. It is a list of pieces, each a Forma expression in one material (a letter)
put down in one or many places as (x, y, z, turn in degrees, scale, tone). Pieces may hang over an edge: they come back in on
the other side, so every tile repeats without a seam."""
import math, random

TILES = {}
class Tile:
    def __init__(self, name, w=8, h=8, seed=None):
        self.name, self.w, self.h, self.pieces = name, w, h, []
        self.r = random.Random(seed if seed is not None else name); TILES[name] = self
    def add(self, mat, expr, at=((0, 0),)):
        at = [at] if isinstance(at[0], (int, float)) else at
        self.pieces.append((mat, expr, [tuple(p) + (0, 0, 0, 0, 1, 0)[len(p):] for p in at]))
        return self
    def tone(self, k=.12): return self.r.uniform(-k, k)
    def spread(self, n, z=0, scale=(1, 1), tone=.15, where=None):
        out = []
        while len(out) < n:
            x, y = self.r.uniform(0, self.w), self.r.uniform(0, self.h)
            if where and not where(x, y): continue
            out.append((x, y, z if not callable(z) else z(x, y), self.r.uniform(0, 360), self.r.uniform(*scale), self.tone(tone)))
        return out

f = lambda v: f'{v:.3f}'.rstrip('0').rstrip('.') if abs(v) > 5e-4 else '0'
pts = lambda p: '[' + ','.join('(' + ','.join(f(c) for c in q) + ')' for q in p) + ']'
# Shapes, each resting on z = 0.
def slab(w, h, t, b=.06): return f'box({f(w)},{f(h)},{f(t)},z0=0) | bevel(top_rim,{f(min(b, t * .8))})'
def hexbolt(r=.09, t=.07): return f'cyl({f(r)},{f(t)},segs=6,z0=0) | bevel(top_rim,{f(r * .25)})'
def dome(r, flat=.5): return 'revolve(' + pts([(r * math.cos(a), r * flat * math.sin(a)) for a in (0, .4, .8, 1.2)] + [(0, r * flat)] + [(0, 0)]) + ', segs=16)'
def disc(r, t, b=.05, segs=32): return f'cyl({f(r)},{f(t)},segs={segs},z0=0) | bevel(top_rim,{f(b)})'
def ring(ro, ri, t): return f'pipe({f(ro)},{f(ri)},{f(t)}) | move(0,0,{f(t / 2)})'
def rod(r, length, axis='x', segs=16): return f'cyl({f(r)},{f(length)},segs={segs},axis={axis})'
def tube(path, r): return f'tube({pts(path)}, r={f(r)})'
def cham(w, h, c): return [(-w/2 + c, -h/2), (w/2 - c, -h/2), (w/2, -h/2 + c), (w/2, h/2 - c), (w/2 - c, h/2), (-w/2 + c, h/2), (-w/2, h/2 - c), (-w/2, -h/2 + c)]
def inset(poly, d):
    """The outline moved inwards by d (for convex ones)."""
    n, out = len(poly), []
    for i in range(n):
        a, b, c = poly[i - 1], poly[i], poly[(i + 1) % n]
        def line(p, q):
            l = math.hypot(q[0] - p[0], q[1] - p[1]) or 1; nx, ny = -(q[1] - p[1]) / l, (q[0] - p[0]) / l
            return nx, ny, nx * p[0] + ny * p[1] + d
        n1, n2 = line(a, b), line(b, c); det = n1[0] * n2[1] - n1[1] * n2[0]
        if abs(det) < .08: out.append((b[0] + n1[0] * d, b[1] + n1[1] * d)); continue
        x, y = (n1[2] * n2[1] - n1[1] * n2[2]) / det, (n1[0] * n2[2] - n1[2] * n2[0]) / det
        if math.hypot(x - b[0], y - b[1]) > 3 * abs(d): k = 3 * abs(d) / math.hypot(x - b[0], y - b[1]); x, y = b[0] + (x - b[0]) * k, b[1] + (y - b[1]) * k
        out.append((x, y))
    return out
def block(poly, t, b=.08, steps=1):
    """A slab of any convex outline with its upper edge worn off."""
    layers = [(0, poly), (max(.01, t - b), poly)] + [(t - b + b * math.sin(math.pi / 2 * k / steps), inset(poly, b * (1 - math.cos(math.pi / 2 * k / steps)))) for k in range(1, steps + 1)]
    return 'loft([' + ','.join(f'({f(z)},{pts(p)})' for z, p in layers) + '])'
def plate(w, h, t, c=.2, b=.06): return block(cham(w, h, c), t, b)
def rock(r, n=8, high=.6):
    """A lump of broken rock about one unit across."""
    angle = sorted((i + r.uniform(-.3, .3)) / n * 2 * math.pi for i in range(n)); reach = [r.uniform(.38, .55) for _ in range(n)]
    ox, oy = r.uniform(-.1, .1), r.uniform(-.1, .1); lay = []
    for z, k in ((0, 1), (high * r.uniform(.4, .6), r.uniform(.8, .95)), (high, r.uniform(.35, .55))):
        lay.append((z, [(math.cos(a) * d * k + ox * z / high, math.sin(a) * d * k + oy * z / high) for a, d in zip(angle, reach)]))
    return 'loft([' + ','.join(f'({f(z)},{pts(p)})' for z, p in lay) + '])'
def cells(r, n, w, h, relax=1, stretch=1):
    """Cracks: the tile broken into n pieces that fit across its edges. Gives (centre, outline round it) for each."""
    seeds = [(r.uniform(0, w), r.uniform(0, h)) for _ in range(n)]
    for step in range(relax + 1):
        out = []
        for i, (x, y) in enumerate(seeds):
            poly = [(-w/2, -h/2), (w/2, -h/2), (w/2, h/2), (-w/2, h/2)]
            near = sorted(((a + i2 * w - x, b + j2 * h - y) for k, (a, b) in enumerate(seeds) for i2 in (-1, 0, 1) for j2 in (-1, 0, 1) if (k, i2, j2) != (i, 0, 0)), key=lambda d: d[0] ** 2 + (d[1] * stretch) ** 2)[:24]
            for dx, dy in near:
                ny = dy * stretch * stretch; c = (dx * dx + dy * ny) / 2; new = []
                for a, b in zip(poly, poly[1:] + poly[:1]):
                    da, db = a[0] * dx + a[1] * ny - c, b[0] * dx + b[1] * ny - c
                    if da <= 0: new.append(a)
                    if da * db < 0: t = da / (da - db); new.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
                poly = new
            clean = [p for k, p in enumerate(poly) if math.hypot(p[0] - poly[k - 1][0], p[1] - poly[k - 1][1]) > .03]
            out.append(((x, y), clean))
        if step < relax:
            seeds = [((x + sum(p[0] for p in q) / len(q)) % w, (y + sum(p[1] for p in q) / len(q)) % h) for (x, y), q in out]
    return out
def wander(r, x, y, turn, n, step, sway=.35, z=lambda k: 0):
    out = []
    for k in range(n):
        out.append((x, y, z(k))); turn += r.uniform(-sway, sway); x += math.cos(turn) * step; y += math.sin(turn) * step
    return out
def across(r, y, w, n, sway, z=lambda k: 0):
    """A path from one side of the tile to the other that meets itself when the tile repeats."""
    ys = [r.uniform(-sway, sway) for _ in range(n)]; ys.append(ys[0]); zs = [z(k) for k in range(n)]; zs.append(zs[0])
    return [(w * k / n, y + ys[k], zs[k]) for k in range(n + 1)]
