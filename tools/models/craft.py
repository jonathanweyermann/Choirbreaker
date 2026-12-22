"""The swarm's craft, written as Forma programs.

Each craft is a function that returns named parts as Forma-Pipe expressions. A part's first letter says what it is:
  h  hull plate, in the craft's own colour
  t  trim: darker working parts (guns, ribs, pipes, joints)
  g  glow: eyes, engines and sacs, drawn lit in the craft's eye colour
Parts may overlap freely: the game draws them together. The axes are the game's: x to the side, y up, z forward (the nose).
`build.py` writes each one to forma/<name>.forma, runs Forma on it, and packs the meshes for the game.
"""
from math import cos, sin, pi

f = lambda v: f'{v:.3f}'.rstrip('0').rstrip('.') if v else '0'
P = lambda *v: '(' + ','.join(f(x) for x in v) + ')'

# ---- A few shapes the craft share ------------------------------------------------------------------------------------------
def ring(cx, cy, rx, ry, n=10, power=2.4, flat=0.0):
    """Points round a rounded-square section; `flat` squashes the underside."""
    pts = []
    for k in range(n):
        a = (k + 0.5) / n * 2 * pi
        c, s = cos(a), sin(a)
        x, y = abs(c) ** (2 / power) * (1 if c > 0 else -1), abs(s) ** (2 / power) * (1 if s > 0 else -1)
        if y < 0: y *= 1 - flat
        pts.append(P(cx + x * rx, cy + y * ry))
    return '[' + ','.join(pts) + ']'

def body(*secs, n=10, power=2.4, flat=0.0, sub=0):
    """A hull lofted nose-ward through sections (z, cx, cy, rx, ry)."""
    e = f'loft([{",".join(f"({f(z)},{ring(cx, cy, rx, ry, n, power, flat)})" for z, cx, cy, rx, ry in sorted(secs))}], segs={n})'
    return e + (f' | subsurf(levels={sub})' if sub else '')

def claw(*secs, n=6): return body(*secs, n=n, power=2)
def ball(rx, ry, rz, at=(0, 0, 0), segs=12): return f'sphere(1, segs={segs}) | scale{P(rx, ry, rz)} | move{P(*at)}'
def box(sx, sy, sz, at=(0, 0, 0), bevel=0.06, turn=None):
    return f'box({f(sx)},{f(sy)},{f(sz)})' + (f' | bevel(all,{f(bevel)})' if bevel else '') + (f' | rot{P(*turn)}' if turn else '') + f' | move{P(*at)}'
def rod(r, h, at=(0, 0, 0), axis='z', segs=8, bevel=0): return f'cyl({f(r)},{f(h)},segs={segs},axis={axis})' + (f' | bevel(all,{f(bevel)})' if bevel else '') + f' | move{P(*at)}'
def spike(r0, r1, h, at, turn=(0, 0, 0), segs=6): return f'cone({f(r0)},{f(r1)},{f(h)},segs={segs}) | move(0,0,{f(h / 2)}) | rot{P(*turn)} | move{P(*at)}'
def pipe(ro, ri, h, at=(0, 0, 0), axis='z', segs=10): return f'pipe({f(ro)},{f(ri)},{f(h)},segs={segs},axis={axis}) | move{P(*at)}'
def hoop(R, r, at=(0, 0, 0), turn=None, squash=1, segs=18): return f'torus({f(R)},{f(r)},segs={segs}) | scale(1,{f(squash)},1)' + (f' | rot{P(*turn)}' if turn else '') + f' | move{P(*at)}'
def hose(pts, r): return f'tube([{",".join(P(*p) for p in pts)}], r={f(r)})'
def blade(pts, thick, at=(0, 0, 0), turn=(90, 0, 0), bevel=0.05):
    """A flat plate cut to an outline of (x, z) points, lying level. One with inward corners gets a raised inner plate
    instead of a bevel, since Forma can't bevel those cleanly."""
    n = len(pts)
    slab = lambda ring, t: f'extrude2d([{",".join(P(x, z) for x, z in ring)}], z0={f(-t / 2)}, z1={f(t / 2)})'
    turns = [(pts[k][0] - pts[k - 1][0]) * (pts[(k + 1) % n][1] - pts[k][1]) - (pts[k][1] - pts[k - 1][1]) * (pts[(k + 1) % n][0] - pts[k][0]) for k in range(n)]
    if min(turns) < 0 < max(turns):
        cx, cz = sum(x for x, _ in pts) / n, sum(z for _, z in pts) / n
        e = slab(pts, thick * .5) + ' | add(' + slab([(cx + (x - cx) * .78, cz + (z - cz) * .78) for x, z in pts], thick) + ')'
    else: e = slab(pts, thick) + (f' | bevel(all,{f(bevel)})' if bevel else '')
    return e + f' | rot(90,0,0) | move{P(*at)}'
both = ' | mirror(x)'
def scale_plate(w, h, l, at, tilt=10):
    """One overlapping plate of a carapace: a shallow dome with its back edge cut square."""
    return f'sphere(1, segs=12) | scale{P(w, h, l)} | cut(box({f(w * 3)},{f(h * 4)},{f(l * 2)}) | move(0,0,{f(-l * 1.55)})) | cut(box({f(w * 3)},{f(h * 2)},{f(l * 3)}) | move(0,{f(-h)},0)) | rot({f(tilt)},0,0) | move{P(*at)}'

# ---- The small craft ---------------------------------------------------------------------------------------------------------
def drone():
    return dict(
        h_body=body((-2.1, 0, .05, .55, .5), (-1.3, 0, .05, 1.0, .8), (0, 0, 0, 1.25, .95), (1.1, 0, -.05, 1.05, .75), (1.9, 0, -.12, .55, .4)),
        h_brow=scale_plate(1.35, .75, 1.7, (0, .42, .35), -8),
        h_back=scale_plate(1.15, .7, 1.3, (0, .4, -1.0), -14),
        h_arm=ball(.62, .6, .95, (1.6, -.05, -.1), 10) + both,
        h_claw=claw((.2, 1.85, -.1, .42, .42), (1.4, 2.25, -.3, .32, .34), (2.4, 2.05, -.55, .2, .24), (3.2, 1.5, -.7, .03, .03)) + both,
        t_jaw=claw((.9, .5, -.6, .26, .22), (1.9, .72, -.8, .18, .16), (2.8, .42, -.85, .03, .03)) + both,
        t_rib=hoop(1.16, .13, (0, .02, -.95), squash=.8, segs=14),
        t_keel=box(.34, .5, 2.2, (0, -.95, -.2), .08),
        t_gun=rod(.15, 1.5, (1.6, -.62, .7), segs=6) + both,
        t_fin=blade([(0, .6), (1.5, -.9), (1.35, -1.5), (0, -.7)], .16, (1.7, .2, -.5)) + both,
        t_jet=pipe(.56, .38, .6, (0, .05, -2.25)),
        g_jet=rod(.4, .1, (0, .05, -2.3)), g_eye=ball(.34, .24, .3, (0, .12, 1.92), 8), g_side=ball(.14, .12, .24, (1.0, .22, 1.2), 6) + both)

def hunter():
    return dict(
        h_head=body((-.2, 0, .1, .6, .5), (.9, 0, .08, .72, .55), (2.0, 0, -.05, .42, .34), (2.9, 0, -.15, .1, .1), n=8),
        h_tail=body((-2.7, 0, .3, .08, .08), (-2.0, 0, .25, .4, .36), (-1.1, 0, .16, .62, .52), (0, 0, .08, .5, .42), n=8),
        h_scythe=blade([(.3, .9), (1.9, 1.5), (3.1, .5), (2.1, .5), (.5, -.3)], .18, (.2, .16, -.1), bevel=.06) + both,
        h_under=blade([(.2, .2), (1.6, -.5), (2.2, -2.0), (1.1, -1.2), (.2, -.8)], .14, (.2, -.1, -.2), bevel=.04) + both,
        t_jaw=claw((1.7, .34, -.22, .16, .14), (2.6, .62, -.3, .12, .1), (3.6, .22, -.3, .02, .02), n=5) + both,
        t_ring=hoop(.6, .09, (0, .16, -1.1), squash=.85, segs=12), t_ring2=hoop(.5, .08, (0, .22, -1.7), squash=.85, segs=12),
        t_spine=spike(.14, .01, .9, (0, .5, .2), (-125, 0, 0), 5),
        t_jet=pipe(.26, .16, .7, (.62, .02, -1.0), segs=8) + both,
        g_jet=rod(.17, .1, (.62, .02, -1.2), segs=8) + both, g_eye=ball(.15, .12, .3, (.4, .26, 1.6), 6) + both)

def skimmer():
    return dict(
        h_body=body((-1.5, 0, .1, .3, .25), (-.7, 0, .12, .75, .5), (.5, 0, .05, .82, .52), (1.5, 0, -.05, .5, .34), (2.4, 0, -.15, .08, .08), n=8),
        h_cowl=scale_plate(.72, .55, 1.1, (0, .28, .5), -8),
        h_boom=body((-2.2, 1.95, .0, .2, .2), (-1.4, 2.0, 0, .44, .42), (.3, 2.05, -.05, .5, .46), (1.5, 1.95, -.15, .22, .22), (2.5, 1.5, -.3, .02, .02), n=8) + both,
        h_wing=blade([(.4, .8), (2.0, .2), (2.0, -.9), (.4, -.5)], .26, (0, .04, 0), bevel=.08) + both,
        h_tip=blade([(0, .5), (1.4, -.5), (1.6, -1.4), (0, -.6)], .12, (2.35, .05, -.1)) + both,
        t_tail=blade([(-.3, -1.0), (.3, -1.0), (.9, -2.3), (0, -1.7), (-.9, -2.3)], .14, (0, .2, 0)),
        t_band=hoop(.49, .07, (2.02, -.02, -.5), segs=12) + both, t_band2=hoop(.51, .07, (2.04, -.04, .2), segs=12) + both,
        t_gun=rod(.1, 1.5, (.42, -.36, 1.3), segs=6) + both,
        t_hose=hose([(.5, .4, -.6), (1.1, .5, -.8), (1.8, .35, -1.0)], .08) + both,
        t_jet=pipe(.34, .22, .5, (2.0, 0, -2.0), segs=8) + both,
        g_jet=rod(.23, .1, (2.0, 0, -2.05), segs=8) + both, g_eye=ball(.3, .14, .3, (0, .12, 1.75), 8))

def striker():
    # Three-sided, so it has no top, no wings and no tail: hooked arms, each under its own row of scales, closing round an
    # open maw. The arm is drawn pointing up; the other two are the same arm turned a third of the way round each way.
    arm = dict(
        h_arm=claw((-1.7, 0, .7, .3, .3), (-1.0, 0, 1.55, .46, .42), (-.1, 0, 2.35, .5, .42), (.9, 0, 2.75, .42, .34), (1.9, 0, 2.6, .3, .26), (2.9, 0, 1.95, .19, .18), (3.8, 0, 1.0, .03, .03), n=8),
        h_scale1=scale_plate(.66, .5, 1.0, (0, 1.75, -.75), -42), h_scale2=scale_plate(.68, .5, 1.05, (0, 2.45, .15), -24), h_scale3=scale_plate(.56, .42, .95, (0, 2.8, 1.15), 2),
        t_spur=spike(.2, .01, 1.7, (0, 2.6, -.1), (-128, 0, 0), 5), t_barb=spike(.13, .01, .9, (0, 2.95, 1.0), (-128, 0, 0), 5),
        t_sinew=hose([(0, .7, .4), (0, 1.1, .38), (0, 1.6, .5), (0, 2.1, .78), (0, 2.6, 1.2)], .11),
        t_tendril=hose([(0, .55 + .22 * u + .34 * sin(u * 5.2), -1.7 - 3.2 * u) for u in (k / 10 for k in range(11))], .1),
        g_vein=claw((-.4, 0, 1.82, .1, .1), (.8, 0, 2.38, .13, .1), (2.0, 0, 2.3, .1, .09), (2.9, 0, 1.78, .03, .03), n=5), g_tail=ball(.15, .15, .3, (0, .5, -5.0), 8))
    return dict(
        h_gut=body((-3.0, 0, 0, .1, .1), (-2.3, 0, 0, .52, .52), (-1.4, 0, 0, .82, .82), (-.4, 0, 0, .98, .98), (.4, 0, 0, .86, .86), n=12, power=2),
        t_rib1=hoop(.98, .12, (0, 0, -.75), segs=15), t_rib2=hoop(.86, .11, (0, 0, -1.35), segs=15), t_rib3=hoop(.68, .1, (0, 0, -1.95), segs=15),
        t_lip=hoop(.84, .2, (0, 0, .5), segs=15),
        **{f't_tooth{k}': f'{spike(.14, .01, 1.0, (0, .78, .5), (24, 0, 0), 5)} | rot(0,0,{72 * k + 36})' for k in range(5)},
        g_maw=ball(.66, .66, .5, (0, 0, .5), 12),
        **arm, **{f'{p}_side': f'{e} | rot(0,0,120)' + both for p, e in arm.items()},
        **{f'g_eye{k}': f'{ball(.13, .2, .26, (0, .98, -.15), 6)} | rot(0,0,{120 * k + 60})' for k in range(3)})

def phantom():
    return dict(
        h_core=body((-1.8, 0, .1, .5, .16), (-.6, 0, .16, .9, .42), (.9, 0, .08, .75, .36), (2.2, 0, -.02, .34, .18), (3.2, 0, -.08, .03, .03), n=8),
        h_mantle=blade([(0, 2.2), (1.0, 1.5), (3.0, 1.0), (4.2, -.9), (2.9, -.4), (2.2, -1.7), (1.3, -.8), (0, -1.4)], .2, (0, 0, 0), bevel=.08) + both,
        h_upper=blade([(0, 1.5), (.9, 1.0), (2.3, .3), (2.9, -1.2), (1.6, -.6), (0, -1.0)], .14, (0, .2, -.1), bevel=.05) + both,
        h_lower=blade([(0, 1.0), (.8, .8), (1.8, 0), (1.9, -1.1), (.9, -.7), (0, -.9)], .14, (0, -.22, .1), bevel=.05) + both,
        h_horn=claw((1.0, .95, 0, .18, .12), (2.2, 1.2, -.05, .13, .1), (3.6, .6, -.1, .02, .02), n=5) + both,
        t_spine=spike(.16, .02, 2.2, (0, .42, .1), (-172, 0, 0), 5),
        t_gill=box(.5, .1, .12, (.72, .48, -.1), .02, (0, 25, 0)) + both, t_gill2=box(.5, .1, .12, (.72, .45, -.45), .02, (0, 25, 0)) + both,
        t_tail=hose([(.3, .1, -1.5), (.5, .2, -2.4), (.35, .1, -3.3)], .07) + both,
        g_slit=box(.7, .07, .14, (.8, .02, -1.35), 0, (0, 18, 0)) + both, g_eye=ball(.1, .08, .34, (.36, .26, 1.4), 6) + both, g_tail=ball(.11, .11, .14, (.35, .1, -3.35), 6) + both)

def sentry():
    legs = [(1, 1), (1, -1)]
    return dict(
        h_dome=body((-1.3, 0, .25, .75, .65), (-.5, 0, .3, 1.2, .95), (.6, 0, .25, 1.15, .85), (1.4, 0, .1, .6, .5)),
        h_cowl=scale_plate(1.2, .8, 1.5, (0, .55, .15), -6),
        h_cheek=ball(.5, .55, .8, (1.25, .15, .1), 8) + both,
        t_base=f'cyl(1.0,.5,segs=10,axis=y) | bevel(all,.1) | move(0,-.85,0)', t_neck=rod(.6, .7, (0, -.5, 0), 'y', 8),
        t_gun=pipe(.24, .13, 2.2, (1.25, .05, 1.5), segs=8) + both, t_sleeve=rod(.34, .8, (1.25, .05, .9), segs=8, bevel=.06) + both,
        **{f't_leg{k}': hose([(x * .7, -.8, z * .7), (x * 1.6, -.35, z * 1.5), (x * 2.0, -1.6, z * 1.9)], .2) for k, (x, z) in enumerate([(1, 1), (-1, 1), (1, -1), (-1, -1)])},
        **{f'h_knee{k}': ball(.34, .3, .34, (x * 1.6, -.35, z * 1.5), 8) for k, (x, z) in enumerate([(1, 1), (-1, 1), (1, -1), (-1, -1)])},
        t_mast=rod(.06, 1.2, (-.5, 1.6, -.6), 'y', 5),
        g_eye=ball(.36, .24, .24, (0, .3, 1.42), 8), g_vent=box(.9, .1, .1, (0, .55, -1.18), 0), g_lamp=ball(.12, .12, .12, (-.5, 2.2, -.6), 6))

def lancer():
    return dict(
        h_body=body((-2.4, 0, .1, .6, .55), (-1.4, 0, .1, 1.05, .9), (0, 0, .05, 1.0, .85), (1.4, 0, 0, .65, .6), (2.6, 0, 0, .42, .42)),
        h_hood=scale_plate(.95, .85, 1.6, (0, .45, -.4), -5),
        h_pod=body((-2.6, 2.1, 0, .3, .3), (-1.6, 2.15, 0, .62, .66), (0, 2.1, 0, .5, .55), (1.1, 1.9, -.05, .08, .08), n=8) + both,
        h_strut=blade([(.5, .2), (2.1, -.5), (2.1, -1.4), (.5, -1.2)], .34, (0, .02, 0), bevel=.1) + both,
        t_lance=pipe(.26, .13, 4.2, (0, 0, 4.5), segs=8),
        t_coil1=hoop(.5, .14, (0, 0, 3.1), segs=14), t_coil2=hoop(.46, .13, (0, 0, 4.0), segs=14), t_coil3=hoop(.42, .12, (0, 0, 4.9), segs=14),
        h_prong=claw((2.2, .62, .3, .2, .2), (3.8, .95, .42, .16, .16), (5.8, .66, .28, .1, .1), (7.0, .24, .1, .02, .02), n=5) + both,
        h_fang=claw((2.2, 0, -.55, .24, .2), (4.0, 0, -.95, .18, .16), (6.6, 0, -.3, .02, .02), n=5),
        t_feed=hose([(.5, .8, -1.0), (.7, 1.1, .4), (.3, .75, 2.0)], .1) + both,
        t_tank=ball(.4, .4, .9, (.55, -.7, -.8), 8) + both, t_rib=hoop(1.0, .1, (0, .1, -1.5), squash=.86, segs=14),
        t_jet=pipe(.44, .3, .6, (2.1, 0, -2.6), segs=8) + both,
        g_jet=rod(.31, .1, (2.1, 0, -2.65), segs=8) + both, g_tip=ball(.2, .2, .3, (0, 0, 6.5), 8), g_coil1=rod(.34, .16, (0, 0, 3.55)), g_coil2=rod(.31, .16, (0, 0, 4.45)), g_eye=ball(.16, .12, .24, (.5, .42, 1.1), 6) + both)

def aegis():
    third = lambda e, k: f'{e} | rot(0,{120 * k},0)'
    return dict(
        h_core=ball(1.25, 1.2, 1.25, segs=14), h_cap=scale_plate(1.15, .9, 1.3, (0, .7, 0), 0), h_chin=f'cone(.95,.15,1.2,segs=8) | rot(90,0,0) | move(0,-1.5,0)',
        **{f'h_petal{k}': third('sphere(1, segs=14) | scale(1.15,1.5,.5) | cut(sphere(1, segs=14) | scale(1.2,1.6,.5) | move(0,0,-.28)) | rot(-8,0,0) | move(0,.1,2.35)', k) for k in range(3)},
        **{f't_arm{k}': third(hose([(0, -.2, .9), (0, -.7, 1.6), (0, -.1, 2.4)], .2), k) for k in range(3)},
        **{f't_horn{k}': third(spike(.24, .02, 1.5, (0, .9, .7), (-62, 0, 0), 6), k + .5) for k in range(3)},
        t_gimbal='torus(1.72,.16,segs=24) | rot(90,0,0) | move(0,-.15,0)', t_mast=rod(.16, 1.2, (0, 1.9, 0), 'y', 6), t_collar=rod(.55, .3, (0, 1.45, 0), 'y', 8, .06),
        g_ring='torus(1.42,.11,segs=24) | rot(90,0,0) | move(0,.12,0)', g_tip=ball(.26, .34, .26, (0, 2.6, 0), 8),
        **{f'g_lens{k}': third(ball(.3, .42, .16, (0, .1, 2.82), 8), k) for k in range(3)}, g_base=ball(.22, .3, .22, (0, -2.2, 0), 8))

def brood():
    spines = [(-30, 1.2, -1.2), (0, 1.5, -.2), (28, 1.25, .9)]
    return dict(
        h_sac=ball(2.1, 1.55, 2.4, (0, .15, -.5), 16), h_head=body((.8, 0, .1, 1.35, .95), (2.0, 0, -.05, 1.05, .7), (2.9, 0, -.25, .45, .32)),
        h_plate1=scale_plate(1.75, 1.0, 1.5, (0, .95, 1.0), -14), h_plate2=scale_plate(2.0, 1.1, 1.6, (0, 1.05, -.2), -4), h_plate3=scale_plate(1.7, 1.1, 1.5, (0, .9, -1.5), 12),
        **{f't_spine{k}': spike(.24, .02, 1.3, (x, y + .25, z), (-105, side * 25, 0), 5) for k, (x, y, z, side) in enumerate([(.9, 1.5, .6, 1), (-.9, 1.5, .6, -1), (1.0, 1.6, -.8, 1), (-1.0, 1.6, -.8, -1), (0, 1.9, -1.6, 0), (0, 1.95, 0, 0)])},
        t_leg1=hose([(1.5, -.4, 1.2), (2.7, .3, 1.8), (3.0, -1.2, 2.5)], .17) + both, t_leg2=hose([(1.8, -.4, 0), (3.1, .4, 0), (3.5, -1.3, .2)], .18) + both, t_leg3=hose([(1.6, -.4, -1.4), (2.8, .3, -2.0), (3.0, -1.3, -2.7)], .17) + both,
        h_foot0=spike(0.2, .03, 0.8, (3.0, -1.1, 2.45), (80, 0, 0), 6) + both, h_foot1=spike(0.2, .03, 0.8, (3.48, -1.2, .2), (80, 0, 0), 6) + both, h_foot2=spike(0.2, .03, 0.8, (3.0, -1.2, -2.65), (80, 0, 0), 6) + both, h_knee1=ball(.32, .32, .32, (2.7, .3, 1.8), 8) + both, h_knee2=ball(.34, .34, .34, (3.1, .4, 0), 8) + both, h_knee3=ball(.32, .32, .32, (2.8, .3, -2.0), 8) + both,
        t_jaw=claw((2.2, .5, -.35, .24, .2), (3.2, .85, -.5, .18, .15), (4.1, .3, -.6, .02, .02), n=5) + both, t_cradle=hoop(1.75, .16, (0, -.85, -.5), (90, 0, 0), segs=20),
        g_egg1=ball(.62, .6, .62, (.85, -1.05, .35), 10) + both, g_egg2=ball(.66, .62, .66, (.8, -1.1, -1.1), 10) + both, g_egg3=ball(.6, .6, .6, (0, -1.3, -2.1), 10),
        g_eye=ball(.17, .14, .2, (.45, .25, 2.55), 6) + both, g_eye2=ball(.11, .1, .14, (.75, .3, 2.2), 6) + both)

def miner():
    return dict(
        h_hull=f'box(2.7,1.8,3.4) | bevel(all,.4,segs=2) | cut(box(3.2,.5,1.1) | move(0,-.2,-.6)) | move(0,.1,-.3)',
        h_brow=scale_plate(1.5, .9, 1.7, (0, .75, .3), -8), h_stern=scale_plate(1.4, .9, 1.3, (0, .8, -1.3), 10),
        h_drum='cyl(.78,3.2,segs=10,axis=z) | bevel(all,.15) | cut(torus(.82,.1,segs=10), at=[(0,0,-.7),(0,0,0),(0,0,.7)]) | move(2.1,-.35,-.2)' + both,
        t_drill='cone(.95,.06,1.9,segs=10) | cut(torus(.86,.08,segs=10), at=[(0,0,-.6)]) | cut(torus(.6,.08,segs=10), at=[(0,0,-.05)]) | cut(torus(.36,.07,segs=10), at=[(0,0,.45)]) | move(0,-.2,2.4)',
        t_collar=rod(1.05, .5, (0, -.2, 1.45), segs=10, bevel=.1),
        t_jaw=claw((1.0, 1.05, -.5, .34, .3), (2.2, 1.6, -.6, .26, .24), (3.5, 1.0, -.5, .04, .04)) + both, t_jawtop=claw((1.0, 0, .75, .32, .28), (2.3, 0, 1.2, .24, .2), (3.5, 0, .75, .03, .03)),
        t_arm=hose([(1.2, .6, .8), (1.9, .7, .4), (2.1, .3, 0)], .16) + both, t_stack=rod(.2, .9, (.6, 1.6, -1.4), 'y', 8) + both, t_rack=box(1.2, .5, 1.6, (0, -1.05, -.6), .08),
        g_mine=ball(.3, .3, .3, (0, -1.35, -.1), 8), g_mine2=ball(.3, .3, .3, (0, -1.35, -.95), 8),
        g_jet=rod(.55, .12, (2.1, -.35, -1.82), segs=10) + both, g_eye=box(1.5, .16, .2, (0, .62, 1.42), 0), g_slot=box(2.72, .22, .8, (0, -.1, -.9), 0))

def courier():
    return dict(
        h_body=body((-2.2, 0, .1, .6, .5), (-1.2, 0, .12, .85, .68), (.4, 0, .08, .72, .55), (2.0, 0, 0, .5, .38), (3.8, 0, -.12, .06, .06), n=8),
        h_crest=scale_plate(.6, .95, 1.8, (0, .3, -.4), -4),
        h_engine=body((-2.6, 1.6, .05, .5, .5), (-1.4, 1.65, .05, .78, .8), (.2, 1.6, 0, .6, .6), (1.4, 1.35, -.05, .2, .2), n=8) + both,
        h_fin=blade([(0, .6), (1.2, -.8), (1.9, -2.6), (.8, -1.6), (0, -1.2)], .16, (2.1, .05, -.2)) + both, h_vane=blade([(0, .4), (1.0, -.8), (1.2, -2.0), (0, -1.0)], .14, (0, 0, 0)).replace(' | move(0,0,0)', '') + ' | rot(0,0,90) | move(0,.7,-.9)',
        t_pylon=box(1.2, .24, 1.1, (.9, .05, -.8), .06) + both, t_band=hoop(.8, .08, (1.65, .05, -1.3), segs=14) + both, t_band2=hoop(.72, .08, (1.62, .02, -.4), segs=14) + both,
        t_aerial=hose([(.2, .4, 1.4), (.7, .8, 0), (1.1, 1.3, -2.2)], .05) + both, t_probe=rod(.06, 1.6, (0, -.12, 4.3), segs=5), t_gut=ball(.42, .34, 1.3, (0, -.5, -.3), 8),
        t_jet=pipe(.56, .42, .6, (1.6, .05, -2.75)) + both,
        g_jet=rod(.43, .1, (1.6, .05, -2.75)) + both, g_core=ball(.3, .22, .9, (0, -.72, -.3), 8), g_eye=ball(.13, .1, .4, (.32, .2, 2.2), 6) + both, g_tip=ball(.1, .1, .1, (1.1, 1.3, -2.25), 6) + both)

def mine():
    ups = [(0, 0, 0), (0, 90, 0), (0, 180, 0), (0, 270, 0), (90, 0, 0), (-90, 0, 0)]
    return dict(h_shell='sphere(1, segs=12) | cut(torus(1.0,.12,segs=12)) | cut(torus(1.0,.12,segs=12) | rot(90,0,0))',
        **{f't_prong{k}': f'cone(.28,.05,.9,segs=6) | move(0,0,1.25) | rot{P(*r)}' for k, r in enumerate(ups)}, **{f'g_tip{k}': f'sphere(.16,segs=6) | move(0,0,1.72) | rot{P(*r)}' for k, r in enumerate(ups)}, g_band='torus(.94,.09,segs=14)')

def egg():
    return dict(h_sac='sphere(1, segs=14) | scale(1.6,2.0,1.6) | move(0,.3,0)', h_skirt='torus(1.45,.42,segs=16) | rot(90,0,0) | move(0,-1.3,0)',
        **{f't_vein{k}': f'{hose([(1.5, -1.4, 0), (1.72, 0, .1), (1.35, 1.4, 0), (.35, 2.35, 0)], .13)} | rot(0,{60 * k},0)' for k in range(6)},
        **{f't_root{k}': f'{hose([(1.4, -1.3, 0), (2.2, -1.5, .2), (2.8, -2.0, .4)], .15)} | rot(0,{72 * k + 20},0)' for k in range(5)},
        g_mouth=ball(.42, .3, .42, (0, 2.25, 0), 8), **{f'g_spot{k}': f'{ball(.3, .42, .14, (0, .35, 1.56), 8)} | rot(0,{60 * k + 30},0)' for k in range(6)})

# ---- The big ones --------------------------------------------------------------------------------------------------------------
def warden():
    return dict(
        h_hull=body((-3.0, 0, .1, .9, .7), (-2.0, 0, .15, 1.45, 1.05), (-.2, 0, .1, 1.65, 1.15), (1.6, 0, 0, 1.45, .95), (2.9, 0, -.1, .95, .62), (3.7, 0, -.2, .4, .28), n=12),
        h_plate1=scale_plate(1.35, 1.0, 1.7, (0, .5, 1.7), -10), h_plate2=scale_plate(1.6, 1.2, 1.7, (0, .65, .2), -6), h_plate3=scale_plate(1.5, 1.2, 1.6, (0, .65, -1.3), 4),
        h_shoulder=ball(.95, .95, 1.35, (2.15, .1, -.3), 12) + both, h_pauldron=scale_plate(1.0, .9, 1.4, (2.3, .4, -.1), -5) + both,
        t_gunbox='box(1.0,1.0,1.9) | bevel(all,.16) | cut(box(1.2,.16,1.2) | move(0,.2,0)) | move(2.4,-.35,1.5)' + both,
        t_barrel1=pipe(.2, .11, 2.2, (2.15, -.2, 3.2), segs=8) + both, t_barrel2=pipe(.2, .11, 2.2, (2.65, -.2, 3.2), segs=8) + both, t_barrel3=pipe(.22, .12, 2.5, (2.4, -.6, 3.3), segs=8) + both,
        t_brace=hoop(.46, .1, (2.4, -.34, 3.0), segs=12) + both,
        h_tusk=claw((2.2, .8, -.55, .34, .3), (3.4, 1.2, -.75, .25, .22), (4.7, .62, -.8, .03, .03)) + both,
        t_belly='box(1.5,.7,3.0) | bevel(all,.2) | cut(box(2,.3,.22), at=[(0,-.3,-1.0),(0,-.3,-.5),(0,-.3,0),(0,-.3,.5),(0,-.3,1.0)]) | move(0,-1.05,-.2)',
        t_pipes=f'cyl(.2,1.5,segs=8,axis=y) | cut(cyl(.12,.6,segs=8,axis=y) | move(0,.7,0)) | move(.55,1.5,-2.0)' + both, t_pipes2=f'cyl(.2,2.0,segs=8,axis=y) | cut(cyl(.12,.6,segs=8,axis=y) | move(0,.9,0)) | move(.2,1.6,-2.45)' + both,
        h_fin=blade([(0, .7), (1.5, -.9), (1.9, -2.4), (.7, -1.8), (0, -1.0)], .2, (2.8, .2, -.9), bevel=.07) + both,
        t_jet=pipe(.62, .44, .9, (.85, .1, -3.1)) + both, t_jet2=pipe(.42, .28, .8, (2.15, .1, -1.8)) + both,
        g_jet=rod(.45, .1, (.85, .1, -3.2)) + both, g_jet2=rod(.29, .1, (2.15, .1, -1.9)) + both, g_eye=ball(.42, .2, .3, (0, .2, 3.35), 10), g_eye2=ball(.16, .13, .26, (.62, .34, 2.95), 6) + both,
        g_slot=box(1.04, .12, .9, (2.4, -.15, 1.5), 0) + both)

def keeper():
    # The frozen keeper: a beetle the size of a house. Its back is two wing cases over a furnace, with radiator fins between.
    ice = [(2.6, 1.1, -1.4, 35, 1.9), (2.9, .6, -.2, 55, 1.7), (2.3, 1.5, -2.6, 22, 2.2), (1.3, 1.9, -3.1, 12, 1.7)]
    return dict(
        h_thorax=body((-.6, 0, .1, 2.2, 1.4), (.6, 0, .1, 2.35, 1.5), (1.9, 0, 0, 1.9, 1.15), (2.8, 0, -.1, 1.2, .75), n=14),
        h_abdomen=body((-4.6, 0, .1, .6, .5), (-3.8, 0, .1, 1.7, 1.1), (-2.2, 0, .05, 2.35, 1.35), (-.4, 0, 0, 2.2, 1.2), n=14),
        h_case='sphere(1, segs=16) | scale(1.55,1.35,2.5) | cut(box(4,3,6) | move(0,-1.6,0)) | cut(box(1.2,4,7) | move(-1.35,0,0)) | cut(torus(1.9,.09,segs=16) | rot(0,90,0) | scale(1,1,1.2) | move(.2,-.5,-.2)) | rot(0,4,-14) | move(1.25,.55,-1.9)' + both,
        h_collar=scale_plate(2.3, 1.6, 1.6, (0, .55, .9), -10), h_head=body((2.2, 0, -.15, 1.15, .8), (3.3, 0, -.25, 1.0, .65), (4.2, 0, -.4, .5, .32), n=12), h_brow=scale_plate(1.1, .75, 1.2, (0, .2, 3.1), -10),
        t_fins='box(.95,1.5,.14), at=0'.replace(', at=0', '') + ' | bevel(all,.03) | pattern_linear(7, step=(0,0,-.5)) | move(0,.85,-.5)',
        h_mandible=claw((3.4, .7, -.5, .42, .34), (4.8, 1.5, -.6, .34, .28), (6.2, 1.25, -.65, .2, .18), (7.0, .45, -.7, .03, .03), n=8) + both, t_teeth=spike(.16, .02, .7, (1.3, -.6, 5.2), (0, -75, 0), 5) + both, t_teeth2=spike(.14, .02, .6, (1.2, -.62, 6.0), (0, -80, 0), 5) + both,
        t_leg1=hose([(1.7, -.4, 1.4), (3.4, .7, 2.4), (4.2, -1.2, 3.4), (4.0, -2.3, 3.9)], .3) + both, t_leg2=hose([(2.0, -.4, .1), (3.9, .9, .2), (5.0, -1.1, .4), (5.0, -2.4, .6)], .32) + both, t_leg3=hose([(1.9, -.4, -1.6), (3.6, .7, -2.6), (4.5, -1.1, -3.6), (4.4, -2.2, -4.2)], .3) + both,
        h_knee1=ball(.58, .55, .58, (3.4, .7, 2.4), 10) + both, h_knee2=ball(.62, .6, .62, (3.9, .9, .2), 10) + both, h_knee3=ball(.58, .55, .58, (3.6, .7, -2.6), 10) + both,
        h_shin1=f'{ball(.42, .9, .42, (4.15, -1.0, 3.3), 8)}' + both, h_shin2=f'{ball(.46, 1.0, .46, (4.95, -1.0, .4), 8)}' + both, h_shin3=f'{ball(.42, .9, .42, (4.45, -1.0, -3.5), 8)}' + both,
        h_foot0=spike(0.34, .03, 1.2, (4.0, -2.1, 3.85), (80, 0, 0), 6) + both, h_foot1=spike(0.34, .03, 1.2, (5.0, -2.2, .6), (80, 0, 0), 6) + both, h_foot2=spike(0.34, .03, 1.2, (4.4, -2.0, -4.15), (80, 0, 0), 6) + both, t_lance=pipe(.36, .2, 2.4, (0, -1.05, 3.4)), t_lancebox=box(1.1, .8, 2.2, (0, -1.1, 1.8), .16),
        **{f'h_ice{k}': f'cone(.34,.02,{h},segs=5) | move(0,0,{h / 2}) | rot(-70,{a},0) | move{P(x, y, z)}' + both for k, (x, y, z, a, h) in enumerate(ice)},
        g_furnace=ball(.8, .95, 2.0, (0, .85, -2.0), 12), g_eye=ball(.2, .15, .3, (.55, .12, 3.95), 8) + both, g_eye2=ball(.13, .1, .2, (.85, .1, 3.6), 6) + both, g_muzzle=rod(.21, .1, (0, -1.05, 4.5)),
        g_vent1=box(.12, .22, 1.2, (2.25, .2, -2.4), 0, (0, 8, 0)) + both)

def overseer():
    return dict(
        h_hull=body((-3.6, 0, 0, 1.6, .9), (-2.4, 0, 0, 2.5, 1.35), (0, 0, 0, 2.9, 1.5), (2.2, 0, -.05, 2.5, 1.2), (3.8, 0, -.15, 1.5, .75), (4.8, 0, -.25, .6, .35), n=14),
        h_plate1=scale_plate(2.1, 1.1, 2.0, (0, .65, 2.2), -9), h_plate2=scale_plate(2.6, 1.3, 2.0, (0, .85, .3), -4), h_plate3=scale_plate(2.3, 1.3, 2.0, (0, .8, -1.6), 5),
        h_tower=f'box(1.7,1.8,2.2) | bevel(all,.35,segs=2) | cut(box(2.2,.2,1.6), at=[(0,.2,0),(0,.6,0)]) | move(0,2.2,-1.1)', h_crown=scale_plate(1.2, .8, 1.5, (0, 2.9, -.9), -8),
        **{f't_organ{k}': f'cyl(.22,{h},segs=8,axis=y) | cut(cyl(.14,.8,segs=8,axis=y) | move(0,{h / 2},0)) | move{P(x, 1.7 + h / 2, z)}' + both for k, (x, z, h) in enumerate([(1.1, -1.9, 2.8), (1.5, -1.6, 2.2), (1.85, -1.2, 1.6), (.65, -2.3, 3.4)])},
        h_wing=blade([(2.2, 1.8), (3.8, 2.6), (5.6, 1.0), (5.2, -1.8), (3.8, -3.4), (2.2, -2.4)], .6, (0, 0, 0), bevel=.2) + both, h_wingtop=blade([(2.4, 1.2), (3.6, 1.8), (4.8, .7), (4.5, -1.2), (3.4, -2.3), (2.4, -1.6)], .3, (0, .4, 0), bevel=.1) + both,
        h_hook=claw((.8, 5.2, -.1, .42, .36), (2.8, 5.7, -.25, .34, .3), (4.8, 4.9, -.45, .2, .18), (6.0, 3.9, -.5, .03, .03), n=8) + both,
        t_turret='cyl(.8,.6,segs=10,axis=y) | bevel(all,.12) | add(box(.9,.5,1.0) | bevel(all,.1) | move(0,.4,.1)) | move(1.5,1.55,1.5)' + both, t_gun=pipe(.17, .09, 1.9, (1.25, 1.95, 2.8), segs=8) + both, t_gun2=pipe(.17, .09, 1.9, (1.75, 1.95, 2.8), segs=8) + both,
        t_lance=pipe(.55, .32, 2.6, (0, -.85, 4.2), segs=12), t_lancering=hoop(.72, .16, (0, -.85, 4.6), segs=16), t_lancering2=hoop(.72, .16, (0, -.85, 3.9), segs=16),
        t_keel='box(1.4,1.0,5.0) | bevel(all,.25) | cut(box(2,.5,.3), at=[(0,-.4,-1.8),(0,-.4,-1.1),(0,-.4,-.4),(0,-.4,.3),(0,-.4,1.0)]) | move(0,-1.4,-.3)',
        t_jet=pipe(.82, .6, 1.1, (1.35, 0, -3.9), segs=12) + both, t_jet2=pipe(.5, .34, .9, (3.6, 0, -3.1)) + both,
        g_jet=rod(.62, .1, (1.35, 0, -4.0), segs=12) + both, g_jet2=rod(.35, .1, (3.6, 0, -3.2)) + both, g_iris=ball(.62, .42, .4, (0, .22, 4.35), 12), g_muzzle=rod(.33, .1, (0, -.85, 5.3)), g_bridge=box(1.74, .14, 1.2, (0, 2.4, -1.1), 0), g_bridge2=box(1.74, .14, 1.2, (0, 2.8, -1.1), 0),
        g_seam=box(.14, .1, 2.6, (3.2, .62, -.2), 0) + both)

def carrier():
    # The scars of the crossing stay: its port wing is sheared off short, with the spars bare and the flank torn open.
    engines = [(-1.7, -.55), (0, -.65), (1.7, -.55), (-1.7, .55), (0, .65), (1.7, .55)]
    return dict(
        h_hull=body((-5.2, 0, 0, 2.4, 1.1), (-3.8, 0, 0, 3.0, 1.45), (0, 0, 0, 3.1, 1.55), (3.0, 0, -.05, 2.8, 1.3), (5.2, 0, -.2, 1.8, .85), (6.8, 0, -.35, .7, .35), n=14) + ' | cut(box(1.4,1.1,3.2) | bevel(all,.3) | rot(0,6,12) | move(-3.1,.45,-.6))',
        h_plate1=scale_plate(2.2, 1.1, 2.4, (0, .7, 3.6), -8), h_plate2=scale_plate(2.6, 1.25, 2.4, (0, .9, 1.2), -4), h_plate3=scale_plate(2.6, 1.3, 2.4, (.1, .9, -1.2), 3),
        h_castle='box(2.0,1.9,2.6) | bevel(all,.4,segs=2) | cut(box(2.6,.18,2.0), at=[(0,-.1,0),(0,.3,0),(0,.7,0)]) | move(0,2.2,-3.3)', h_prow=claw((5.2, 1.0, -.4, .6, .5), (7.0, 1.6, -.6, .42, .36), (8.8, .9, -.7, .04, .04), n=8) + both,
        h_bay='box(1.9,1.8,5.4) | bevel(all,.35,segs=2) | cut(box(1.0,.9,1.1), at=[(.7,0,-1.6),(.7,0,0),(.7,0,1.6)]) | move(3.6,-.15,.5)', h_bayport='box(1.7,1.7,2.4) | bevel(all,.35,segs=2) | cut(box(1.0,.9,1.1) | move(-.7,0,.2)) | move(-3.5,-.15,2.3)',
        h_wing=blade([(4.2, .2), (6.6, -.8), (8.0, -3.2), (7.6, -5.6), (5.6, -4.2), (4.0, -4.0)], .55, (0, .05, 0), bevel=.18), h_wingtop=blade([(4.3, -.4), (6.0, -1.2), (7.0, -3.2), (5.4, -3.6), (4.2, -3.4)], .28, (0, .42, 0), bevel=.1),
        h_stump=blade([(-3.0, -1.6), (-4.1, -1.9), (-3.8, -2.5), (-4.5, -2.9), (-4.0, -3.5), (-4.3, -4.0), (-3.0, -4.2)], .5, (0, .05, 0), bevel=0),
        t_spar1=rod(.14, 2.6, (-4.4, .1, -2.3), 'x', 6), t_spar2=rod(.12, 2.2, (-4.2, 0, -3.3), 'x', 6), t_spar3=hose([(-4.0, .1, -2.9), (-5.0, .3, -3.0), (-5.6, -.1, -2.7)], .07),
        **{f't_rib{k}': hose([(-2.7, -.5, z), (-3.05, .1, z), (-2.7, .9, z)], .09) for k, z in enumerate([-1.9, -1.2, -.5, .2, .9])},
        **{f't_organ{k}': f'cyl(.26,{h},segs=8,axis=y) | cut(cyl(.17,.8,segs=8,axis=y) | move(0,{h / 2},0)) | move{P(x, 1.0 + h / 2, z)}' + both for k, (x, z, h) in enumerate([(1.4, -4.2, 3.0), (1.9, -3.8, 2.3), (1.5, -2.2, 1.7)])},
        **{f't_jet{k}': pipe(.72, .52, 1.1, (x, y, -5.7)) for k, (x, y) in enumerate(engines)}, t_wingjet=pipe(.62, .44, 1.2, (6.2, 0, -4.9)),
        t_spine='box(.7,.5,5.5) | bevel(all,.1) | cut(box(1,.3,.25), at=[(0,.2,-2),(0,.2,-1.2),(0,.2,-.4),(0,.2,.4),(0,.2,1.2),(0,.2,2)]) | move(0,2.0,.4)', t_turret='cyl(.6,.5,segs=8,axis=y) | bevel(all,.1) | move(1.5,1.5,3.2)' + both, t_gun=pipe(.14, .08, 1.5, (1.5, 1.6, 4.0), segs=6) + both, t_mast=hose([(.6, 3.0, -3.0), (.7, 4.2, -3.1), (1.2, 4.9, -3.3)], .06),
        **{f'g_jet{k}': rod(.54, .1, (x, y, -5.9)) for k, (x, y) in enumerate(engines) if k != 3}, g_wingjet=rod(.46, .1, (6.2, 0, -5.1)),
        g_bays=box(.12, .7, 4.4, (3.9, -.15, .5), 0), g_bayport=box(.12, .7, .9, (-3.85, -.15, 2.5), 0), g_windows=box(2.04, .1, 1.6, (0, 2.1, -3.3), 0), g_windows2=box(2.04, .1, 1.6, (0, 2.5, -3.3), 0), g_eye=ball(.5, .2, .4, (0, 0, 6.2), 10), g_wound=ball(.35, .5, 1.1, (-2.35, .3, -.5), 10))

def queen():
    bands = [(-.7, 2.0, .05), (-1.9, 2.5, 0), (-3.2, 2.65, -.05), (-4.5, 2.3, -.1), (-5.6, 1.6, -.2)]
    return dict(
        h_thorax=ball(1.8, 1.55, 2.0, (0, .35, 1.3), 16), h_neck=scale_plate(1.8, 1.3, 1.5, (0, .9, 1.7), -12), h_head=body((2.4, 0, .6, .9, .75), (3.4, 0, .55, 1.15, .9), (4.4, 0, .3, .7, .5), (5.0, 0, .1, .3, .22), n=12),
        h_abdomen=ball(2.4, 2.0, 3.7, (0, -.1, -3.0), 18), **{f'h_band{k}': f'sphere(1, segs=16) | scale{P(r, r * .86, 1.0)} | cut(box(8,8,2) | move(0,0,-1.1)) | move{P(0, y, z)}' for k, (z, r, y) in enumerate(bands)},
        t_mandible=claw((4.0, .55, .05, .28, .24), (5.2, 1.05, -.15, .22, .2), (6.5, .3, -.35, .02, .02)) + both, t_mandible2=claw((4.0, .35, -.2, .18, .16), (4.9, .6, -.45, .14, .12), (5.7, .2, -.6, .02, .02), n=5) + both,
        t_antenna=hose([(.4, 1.2, 3.7), (1.2, 2.4, 4.6), (2.2, 2.9, 6.2)], .07) + both,
        **{f'h_crown{k}': f'cone(.26,.02,{h},segs=5) | move(0,0,{h / 2}) | rot(-{a},0,0) | rot(0,0,{s}) | move{P(-sin(s * pi / 180) * .7, 1.25, 3.0)}' for k, (s, a, h) in enumerate([(0, 112, 2.2), (28, 108, 1.9), (-28, 108, 1.9), (54, 104, 1.5), (-54, 104, 1.5)])},
        **{f't_leg{k}': hose([(1.4, 0, z), (3.1, 1.5, z + d), (4.3, -.4, z + d * 1.7), (4.7, -2.5, z + d * 2.2)], .24) + both for k, (z, d) in enumerate([(2.2, 1.2), (1.2, .1), (.2, -1.1)])}, **{f'h_thigh{k}': f'{ball(.42, .42, 1.1, (0, 0, 0), 8)} | rot(0,90,0) | rot(0,0,41) | move{P(2.3, .8, z + d * .5)}' + both for k, (z, d) in enumerate([(2.2, 1.2), (1.2, .1), (.2, -1.1)])},
        **{f'h_knee{k}': ball(.42, .42, .42, (3.1, 1.5, z + d), 8) + both for k, (z, d) in enumerate([(2.2, 1.2), (1.2, .1), (.2, -1.1)])},
        **{f't_spine{k}': spike(.3, .02, 1.3, (0, y, z), (-118, 0, 0), 5) for k, (y, z) in enumerate([(1.95, -1.2), (2.05, -2.6), (1.9, -3.9), (1.4, -5.1)])}, t_sting=hose([(0, -.3, -6.3), (0, .2, -7.4), (0, 1.3, -8.0)], .24), h_sting=spike(.34, .02, 1.6, (0, 1.2, -7.95), (-35, 0, 0), 6), **{f'h_foot{k}': spike(.27, .03, 1.1, (4.68, -2.35, z + d * 2.16), (80, 0, 0), 6) + both for k, (z, d) in enumerate([(2.2, 1.2), (1.2, .1), (.2, -1.1)])}, t_ovi='cone(.75,.4,1.0,segs=10) | move(0,-1.4,-5.6)',
        **{f'g_sac{k}': ball(.5, .5, .6, (2.2 - abs(k - 1) * .12, -.75, -1.6 - k * 1.5), 10) + both for k in range(3)}, g_eye=ball(.26, .24, .3, (.68, .85, 4.1), 8) + both, g_eye2=ball(.15, .13, .18, (.95, .55, 3.95), 6) + both, g_belly=ball(1.5, .6, 2.2, (0, -1.62, -3.0), 12))

def sentinel():
    spin = lambda e, n, k, off=0: f'{e} | rot(0,{360 / n * k + off:.2f},0)'
    return dict(
        h_core=ball(1.75, 1.6, 1.75, segs=18), h_cap='sphere(1, segs=18) | scale(2.0,1.2,2.0) | cut(box(6,3,6) | move(0,-1.5,0)) | move(0,.55,0)', h_base='sphere(1, segs=18) | scale(1.9,1.3,1.9) | cut(box(6,3,6) | move(0,1.5,0)) | move(0,-.55,0)',
        t_rim='torus(3.15,.3,segs=36) | rot(90,0,0)', **{f'h_block{k}': spin('box(1.15,.95,.8) | bevel(all,.16) | cut(box(.7,.3,.4) | move(0,0,.4)) | move(0,0,3.2)', 8, k) for k in range(8)}, **{f't_spoke{k}': spin(hose([(0, 0, 1.4), (0, .5, 2.3), (0, 0, 3.1)], .17), 8, k) for k in range(8)},
        **{f'h_horn{k}': spin(f'{claw((0, 0, 0, .42, .36), (1.4, 0, .5, .3, .26), (2.6, 0, 1.5, .03, .03))} | rot(-38,0,0) | move(0,.9,1.2)', 4, k, 22.5) for k in range(4)}, **{f'h_fang{k}': spin(f'{claw((0, 0, 0, .4, .34), (1.4, 0, -.5, .28, .24), (2.6, 0, -1.5, .03, .03))} | rot(38,0,0) | move(0,-.9,1.2)', 4, k, 67.5) for k in range(4)},
        **{f't_organ{k}': spin(f'cyl(.2,{h},segs=8,axis=y) | cut(cyl(.12,.7,segs=8,axis=y) | move(0,{h / 2},0)) | move(0,{1.4 + h / 2},.75)', 6, k) for k, h in enumerate([2.0, 1.5, 2.3, 1.7, 2.1, 1.4])},
        g_band='torus(1.82,.16,segs=28) | rot(90,0,0)', g_top=ball(.4, .9, .4, (0, 2.2, 0), 8), g_low=ball(.5, .7, .5, (0, -2.0, 0), 8), **{f'g_lamp{k}': spin(box(.6, .22, .1, (0, 0, 3.52), 0), 8, k) for k in range(8)})

def herald():
    # The voice itself: a hooded head in a halo of organ pipes. The game draws it as crystal.
    spin = lambda e, n, k, off=0: f'{e} | rot(0,0,{360 / n * k + off:.2f})'
    pipes = [1.5, 1.1, 1.8, 1.2, 2.2, 1.2, 1.8, 1.1, 1.5, 1.1, 1.8, 1.2, 2.2, 1.2, 1.8, 1.1]
    return dict(
        h_head=body((-2.2, 0, .2, .9, 1.1), (-1.0, 0, .2, 1.5, 1.8), (.4, 0, 0, 1.45, 1.75), (1.6, 0, -.2, .95, 1.2), (2.6, 0, -.5, .3, .4), n=14), h_hood=scale_plate(1.85, 2.4, 2.0, (0, .45, -.9), -10), h_brow=scale_plate(1.2, 1.0, 1.5, (0, .7, .9), 16),
        h_halo='torus(3.1,.34,segs=32) | move(0,0,-.8)', h_halo2='torus(2.5,.16,segs=28) | move(0,0,-.3)',
        **{f'h_pipe{k}': spin(f'cyl(.22,{h},segs=8,axis=y) | cut(cyl(.13,.6,segs=8,axis=y) | move(0,{h / 2},0)) | move(0,{3.2 + h / 2},-.8)', 16, k) for k, h in enumerate(pipes)},
        **{f'h_rib{k}': spin(hose([(0, 1.5, .2), (0, 2.4, .6), (0, 3.0, -.6)], .14), 8, k, 22.5) for k in range(8)}, h_jaw=claw((.8, .7, -1.0, .34, .3), (2.2, 1.05, -1.5, .25, .22), (3.4, .4, -2.0, .03, .03)) + both, h_train=claw((-6.0, 0, -.6, .05, .05), (-4.0, 0, -.2, .4, .5), (-2.0, 0, .1, .8, 1.0), n=8), h_veil=claw((-5.0, 2.3, -1.2, .04, .04), (-3.0, 1.9, -.6, .28, .3), (-1.0, 1.2, 0, .4, .45), n=6) + both,
        g_mouth=ball(.5, .8, .55, (0, -.55, 2.15), 12), g_eye=ball(.34, .2, .4, (.72, .42, 1.45), 8) + both, g_eye2=ball(.22, .15, .34, (1.12, .0, 1.15), 6) + both, g_ring='torus(2.8,.1,segs=32) | move(0,0,-.5)')

def requiem():
    # Humanity's last cruiser, in units of ten metres or so: slab sides, a blunt armoured prow and a drum of cold engines.
    return dict(
        h_hull=body((-6.0, 0, 0, .75, .7), (-4.6, 0, 0, .95, .85), (0, 0, 0, .95, .85), (4.0, 0, 0, .85, .72), (6.2, 0, -.05, .55, .42), (6.6, 0, -.08, .4, .28), n=8, power=5) + ' | cut(box(3,.14,8) | move(0,.1,-.4))',
        h_deck='box(1.1,.4,6.0) | bevel(all,.1) | cut(box(1.4,.14,.2), at=[(0,.2,-2.2),(0,.2,-1.4),(0,.2,-.6),(0,.2,.2),(0,.2,1.0),(0,.2,1.8)]) | move(0,.9,.2)', h_bridge='box(.7,.7,1.2) | bevel(all,.12) | add(box(1.3,.18,.5) | bevel(all,.04) | move(0,.28,.2)) | move(0,1.35,-2.4)',
        h_side='box(.4,1.0,3.4) | bevel(all,.12) | cut(box(.4,.4,.55), at=[(.2,0,-1.1),(.2,0,-.35),(.2,0,.4),(.2,0,1.15)]) | move(1.05,-.05,.8)' + both, h_engine='box(1.0,1.2,2.2) | bevel(all,.2) | move(1.15,0,-4.9)' + both, h_prow='box(.9,.5,1.4) | bevel(all,.12) | move(0,-.5,5.2)', h_fin=blade([(0, 1.0), (.9, -.1), (.9, -1.0), (0, -1.2)], .14, (1.6, .2, -4.9), bevel=.03) + both,
        t_keel='box(.5,.5,8.5) | bevel(all,.08) | cut(box(1,.3,.3), at=[(0,-.2,-3),(0,-.2,-2),(0,-.2,-1),(0,-.2,0),(0,-.2,1),(0,-.2,2),(0,-.2,3)]) | move(0,-.95,-.4)', t_gun='cyl(.26,.24,segs=8,axis=y) | bevel(all,.04) | add(cyl(.05,.9,segs=6,axis=z) | move(.09,.08,.5)) | add(cyl(.05,.9,segs=6,axis=z) | move(-.09,.08,.5))', t_guns='cyl(.26,.24,segs=8,axis=y) | move(0,1.2,2.2)',
        t_hangar=box(.7, .3, 1.4, (0, -1.1, 1.4), .05), t_mast=rod(.03, 1.3, (.2, 2.2, -2.6), 'y', 5), t_mast2=rod(.03, .9, (-.2, 2.0, -2.2), 'y', 5), t_dish='cone(.1,.4,.2,segs=10) | rot(-60,0,0) | move(0,1.85,-2.9)',
        t_jet=pipe(.36, .27, .6, (1.15, .3, -6.1)) + both, t_jet2=pipe(.36, .27, .6, (1.15, -.35, -6.1)) + both, t_jet3=pipe(.5, .38, .6, (0, 0, -6.2)),
        g_jet=rod(.28, .06, (1.15, .3, -6.15)) + both, g_jet2=rod(.28, .06, (1.15, -.35, -6.15)) + both, g_jet3=rod(.39, .06, (0, 0, -6.25)), g_windows=box(.74, .07, .9, (0, 1.45, -2.4), 0), g_strip=box(1.94, .05, 5.0, (0, .1, -.4), 0), g_bays=box(.1, .22, 2.8, (1.12, -.05, .8), 0) + both)

# ---- The pilot's own ship: hull, painted panels, glass, its guns and the cockpit ---------------------------------------------------
def gunship():
    return dict(
        h_body=body((-2.1, 0, .05, .4, .32), (-1.3, 0, .1, .6, .46), (.1, 0, .06, .56, .44), (1.3, 0, -.04, .42, .31), (2.3, 0, -.14, .25, .18), (2.85, 0, -.18, .1, .07), n=12, power=3.2, flat=.2),
        h_spine='box(.36,.34,2.3) | bevel(all,.08) | cut(box(.5,.12,.12), at=[(0,.17,-.8),(0,.17,-.5),(0,.17,-.2),(0,.17,.1)]) | move(0,.5,-1.15)',
        h_intake='box(.46,.5,1.9) | bevel(all,.09) | cut(box(.3,.34,.7) | move(0,0,.75)) | move(.8,.0,-.35)' + both,
        h_nacelle=body((-2.55, .78, .04, .24, .24), (-2.2, .78, .04, .34, .34), (-1.3, .8, .02, .36, .34), (-.6, .8, .0, .24, .26), n=10, power=2.6) + both,
        h_wing=blade([(.8, .35), (1.85, -.55), (2.0, -1.5), (1.7, -1.6), (.8, -1.35)], .13, (0, -.04, 0), bevel=.04) + both,
        h_root='box(.3,.22,1.1) | bevel(all,.06) | move(1.22,-.08,-.4)' + both,
        h_fin=blade([(0, .1), (.95, -.75), (1.05, -1.35), (.1, -1.0)], .09, turn=(90, 0, 0), bevel=.03) + ' | rot(0,0,62) | move(.62,.3,-1.2)' + both,
        t_belly='box(.5,.2,2.6) | bevel(all,.06) | cut(box(.7,.1,.14), at=[(0,-.1,-.9),(0,-.1,-.6),(0,-.1,-.3),(0,-.1,0)]) | move(0,-.4,-.3)',
        t_chin='box(.3,.2,.8) | bevel(all,.05) | move(0,-.38,1.1)',
        t_pod='cyl(.2,1.0,segs=12,axis=z) | bevel(all,.04) | cut(cyl(.06,.4,segs=8,axis=z), at=[(.08,.08,.45),(-.08,.08,.45),(.08,-.08,.45),(-.08,-.08,.45)]) | move(1.62,-.28,-.75)' + both,
        t_pylon=box(.08, .2, .6, (1.62, -.12, -.8), .02) + both,
        t_jet=pipe(.31, .23, .42, (.78, .04, -2.68), segs=14) + both, t_jetrib=hoop(.335, .03, (.78, .04, -2.45), segs=14) + both,
        t_hose=hose([(.36, .5, -.3), (.6, .42, -.7), (.62, .36, -1.3)], .045) + both,
        t_vane='box(.4,.03,.12) | move(.8,.08,.46)' + both, t_vane2='box(.4,.03,.12) | move(.8,-.08,.46)' + both,
        t_mast=rod(.018, .5, (.12, .85, -1.7), 'y', 5), t_probe=rod(.02, .7, (.14, -.2, 3.0), segs=5),
        g_jet=rod(.225, .05, (.78, .04, -2.62), segs=14) + both, g_tip=ball(.04, .04, .08, (1.97, -.03, -1.0), 6) + both, g_slit=box(.03, .05, .9, (1.04, .06, -.5), 0) + both)

def shippaint():
    # Panels in the ship's second colour, standing a little proud of the hull.
    return dict(
        h_nose=body((1.75, 0, -.085, .36, .26), (2.3, 0, -.14, .27, .195), (2.6, 0, -.165, .2, .14), n=12, power=3.2, flat=.2),
        h_wing=blade([(1.45, -.16), (1.86, -.5), (1.97, -1.15), (1.56, -1.15)], .17, (0, -.04, 0), bevel=.03) + both,
        h_fin=blade([(.6, -.42), (.97, -.75), (1.07, -1.35), (.7, -1.24)], .12, turn=(90, 0, 0), bevel=.03) + ' | rot(0,0,62) | move(.62,.3,-1.2)' + both,
        h_cheek='box(.06,.2,.9) | bevel(all,.02) | move(1.03,.14,-.1)' + both, h_spine=box(.2, .06, .7, (0, .68, -1.75), .02))

def shipglass():
    return dict(h_glass=body((-.75, 0, .4, .24, .12), (-.35, 0, .46, .33, .3), (.4, 0, .36, .33, .28), (1.2, 0, .16, .22, .12), n=12, power=2.2))

def gunpulse():
    return dict(h_case='box(.2,.22,.7) | bevel(all,.04) | cut(box(.3,.05,.09), at=[(0,.11,-.2),(0,.11,-.05),(0,.11,.1)])', t_barrel=pipe(.055, .03, 1.1, (0, 0, .85), segs=12), t_shroud=pipe(.085, .05, .42, (0, 0, .62), segs=12),
        t_muzzle=pipe(.08, .04, .16, (0, 0, 1.36), segs=12), t_feed=hose([(-.08, -.1, -.3), (-.16, -.2, -.1), (-.08, -.12, .2)], .035), g_ring=hoop(.07, .016, (0, 0, 1.2), segs=12), g_cell=box(.21, .06, .2, (0, 0, -.18), 0))

def gunrotary():
    return dict(h_case='box(.3,.3,.6) | bevel(all,.06) | cut(box(.4,.06,.1), at=[(0,.15,-.1),(0,.15,.08)]) | move(0,0,-.1)', t_collar=pipe(.17, .12, .2, (0, 0, .28), segs=14), t_drum='cyl(.14,.34,segs=12,axis=x) | bevel(all,.03) | move(0,-.16,-.16)',
        t_motor=rod(.07, .4, (.14, .12, 0), segs=8, bevel=.02), g_cell=box(.31, .05, .22, (0, .02, -.2), 0))
def gunrotor():
    k = [(.085 * cos(a), .085 * sin(a)) for a in (j * 2 * pi / 6 for j in range(6))]
    return dict(**{f't_barrel{j}': pipe(.034, .018, 1.2, (x, y, .9), segs=8) for j, (x, y) in enumerate(k)}, t_core=rod(.04, 1.0, (0, 0, .8), segs=6), t_band=hoop(.115, .022, (0, 0, .75), segs=14), t_band2=hoop(.115, .026, (0, 0, 1.36), segs=14),
        g_ring=hoop(.115, .012, (0, 0, 1.08), segs=14))

def gunheavy():
    return dict(h_case='box(.28,.3,.8) | bevel(all,.06) | cut(box(.4,.07,.1), at=[(0,.15,-.25),(0,.15,-.08),(0,.15,.09)])', h_jacket='box(.2,.2,.62) | bevel(all,.05) | cut(box(.3,.05,.46)) | cut(box(.05,.3,.46)) | move(0,0,.68)',
        t_barrel=pipe(.07, .04, 1.1, (0, 0, .98), segs=12), t_brake='box(.22,.17,.3) | bevel(all,.03) | cut(box(.3,.07,.06), at=[(0,0,-.07),(0,0,.06)]) | cut(cyl(.045,.5,segs=10,axis=z)) | move(0,0,1.58)',
        t_damper=rod(.035, .8, (.1, -.13, .4), segs=8) + both, t_drum='cyl(.15,.22,segs=14,axis=x) | bevel(all,.03) | move(0,-.2,-.15)', g_heat=rod(.074, .5, (0, 0, .7), segs=12), g_cell=box(.29, .06, .3, (0, 0, -.2), 0))

def gunfan():
    return dict(h_case=box(.2, .18, .5, (0, 0, 0), .04), t_barrel=pipe(.04, .022, .7, (.05, 0, .5), segs=10) + both, t_muzzle=pipe(.055, .03, .12, (.05, 0, .84), segs=10) + both, g_cell=box(.21, .04, .2, (0, 0, -.05), 0))

def gunplasma():
    return dict(h_case=body((-.5, 0, 0, .12, .13), (-.3, 0, 0, .2, .2), (.2, 0, 0, .2, .2), (.45, 0, 0, .13, .13), n=10, power=3), t_core=rod(.06, 1.0, (0, 0, .75), segs=10),
        **{f't_coil{j}': hoop(.16 - j * .012, .035, (0, 0, .58 + j * .19), segs=14) for j in range(4)}, t_rail='box(.05,.06,1.0) | bevel(all,.015) | move(0,.17,.8)', t_rail2='box(.05,.06,1.0) | bevel(all,.015) | rot(0,0,120) | move(.147,-.085,.8)' + both,
        t_claw=claw((1.25, 0, .16, .04, .04), (1.45, 0, .18, .035, .05), (1.68, 0, .08, .01, .01)), t_claw2=claw((1.25, .14, -.08, .04, .04), (1.45, .156, -.09, .04, .04), (1.68, .07, -.04, .01, .01)) + both,
        t_tank='cyl(.09,.5,segs=10,axis=z) | bevel(all,.03) | move(.2,-.16,-.1)' + both, g_ball=ball(.085, .085, .1, (0, 0, 1.36), 10), g_core=rod(.075, .5, (0, 0, .85), segs=10), g_cell=box(.36, .05, .25, (0, .04, -.05), 0))

def gunrail():
    return dict(h_case='box(.34,.34,.9) | bevel(all,.07) | cut(box(.5,.07,.12), at=[(0,.17,-.25),(0,.17,-.05),(0,.17,.15)]) | move(0,0,-.1)',
        h_top='box(.16,.09,1.8) | bevel(all,.03) | cut(box(.3,.04,.1), at=[(0,.045,-.6),(0,.045,-.3),(0,.045,0),(0,.045,.3),(0,.045,.6)]) | move(0,.13,1.1)', h_low='box(.16,.09,1.8) | bevel(all,.03) | move(0,-.13,1.1)',
        **{f't_clamp{j}': f'box(.26,.4,.09) | bevel(all,.025) | cut(box(.1,.14,.3)) | move(0,0,{.5 + j * .42})' for j in range(4)}, t_bank='cyl(.08,.6,segs=10,axis=z) | bevel(all,.03) | move(.2,.1,-.1)' + both, t_bank2='cyl(.08,.6,segs=10,axis=z) | bevel(all,.03) | move(.2,-.1,-.1)' + both,
        g_arc=box(.05, .1, 1.7, (0, 0, 1.1), 0), g_cell=box(.35, .05, .3, (0, 0, -.2), 0))

def cockpit():
    # Seen from the pilot's eye at (0, 0, 0): a dashboard with three screens, canopy posts and the nose beyond them.
    screen = lambda x, w: f'box({f(w + .032)},.262,.05) | bevel(all,.01) | cut(box({f(w + .004)},.224,.2)) | rot(24,0,0) | move({f(x)},-.392,.955)'
    bolts = '[' + ','.join(P(x, 0, 0) for x in (-.66, -.4, -.14, .14, .4, .66)) + ']'
    return dict(
        t_hood='box(1.5,.02,.2) | bevel(all,.008) | move(0,-.252,1.05)', t_lip='cyl(.011,1.5,segs=8,axis=x) | move(0,-.254,.945)', t_face='box(1.5,.44,.05) | rot(24,0,0) | move(0,-.44,1.005)',
        h_left=screen(-.322, .33), h_mid=screen(0, .228), h_right=screen(.322, .33),
        h_sill=hose([(.82, -.27, 1.2), (.9, -.28, .6), (.95, -.3, -.2)], .028) + both, h_post=hose([(.82, -.28, 1.2), (.8, .1, 1.06), (.68, .45, .82), (.5, .66, .5)], .022) + both,
        h_bow=hose([(.71, .4, .88), (.4, .525, .93), (0, .555, .95), (-.4, .525, .93), (-.71, .4, .88)], .015), t_gusset='box(.06,.07,.06) | bevel(all,.012) | rot(0,0,35) | move(.7,.4,.87)' + both,
        h_console='box(.26,.12,.8) | bevel(all,.03) | move(.78,-.45,.55)' + both, t_knobs='cyl(.016,.05,segs=8,axis=y) | move(.7,-.375,.75)' + both, t_knobs2='cyl(.016,.05,segs=8,axis=y) | move(.77,-.375,.75)' + both, t_lever='cyl(.013,.16,segs=8,axis=y) | rot(18,0,0) | move(.8,-.33,.62)' + both,
        t_sight='box(.16,.016,.1) | bevel(all,.006) | move(0,-.24,1.05)', h_nose=body((1.3, 0, -.62, .55, .3), (2.2, 0, -.66, .36, .24), (3.0, 0, -.7, .12, .08), n=12, power=3),
        g_lamp=box(.018, .012, .012, (.54, -.32, .925), 0) + both, g_lamp2=box(.018, .012, .012, (.54, -.35, .912), 0) + both, g_lamp3=box(.018, .012, .012, (.54, -.38, .9), 0) + both)

CRAFT = [drone, hunter, skimmer, striker, phantom, sentry, lancer, aegis, brood, miner, courier, mine, egg, warden, keeper, overseer, carrier, queen, sentinel, herald, requiem, gunship, shippaint, shipglass, gunpulse, gunrotary, gunrotor, gunheavy, gunfan, gunplasma, gunrail, cockpit]
