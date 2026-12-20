"""Builds the craft in craft.py with Forma and packs them into the game.

  python build.py            every craft: writes forma/<name>.forma, runs Forma, bakes shading, writes craft.b64
  python build.py --inject   also puts craft.b64 into ../../play/index.html between the CRAFT markers

Needs `forma` on the PATH (github.com/wrong-nebula/forma) and numpy. Nothing here ships with the game but the packed data.

Packed form, deflated and base64'd: for each craft a name, then four meshes: the hull, the hull's half of
the parts that come in mirrored pairs, and the same two for the glow. A mesh is corners (12-bit x, y, z over
the craft's own box, a normal as two bytes, a shade byte with the baked shadow) and triangles (16-bit corner numbers).
Then a count and that many solid boxes (six corners, 12-bit like the rest): only the pieces in structures.py and landmarks.py have any.
"""
import base64, hashlib, pickle, struct, subprocess, sys, zlib
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from pathlib import Path
import numpy as np
import craft, structures
from landmarks import LANDMARKS

HERE = Path(__file__).parent
FORMA, CACHE = HERE / 'forma', HERE / '.cache'
FORMA.mkdir(exist_ok=True); CACHE.mkdir(exist_ok=True)
VERSION = '3'          # raise this when build() or shade() changes, so that every craft is worked out again
CREASE = np.cos(np.radians(38))

def run(args):
    r = subprocess.run(['forma', *args], capture_output=True, text=True, encoding='utf-8')
    return r.returncode, (r.stdout + r.stderr)

def triangles(ids, v):
    """A face as triangles: a fan where it bulges outward all round, else its corners are cut off one at a time."""
    fan = [[ids[0], ids[k], ids[k + 1]] for k in range(1, len(ids) - 1)]
    if len(ids) < 4: return fan
    q = np.array([v[i] for i in ids]); n = np.cross(q, np.roll(q, -1, 0)).sum(0); n = n / (np.linalg.norm(n) or 1)
    turn = lambda a, b, c: np.cross(v[b] - v[a], v[c] - v[b]) @ n
    if all(turn(ids[k - 2], ids[k - 1], ids[k]) > -1e-9 for k in range(len(ids))): return fan
    left, out = list(ids), []
    while len(left) > 3:
        for k in range(len(left)):
            a, b, c = left[k - 1], left[k], left[(k + 1) % len(left)]
            if turn(a, b, c) <= 1e-9: continue
            if any(turn(a, b, p) >= -1e-9 and turn(b, c, p) >= -1e-9 and turn(c, a, p) >= -1e-9 for p in left if p not in (a, b, c)): continue
            out.append([a, b, c]); left.pop(k); break
        else: return fan
    return out + [left]

def read_obj(path):
    v, t = [], []
    for line in path.read_text().splitlines():
        if line.startswith('v '): v.append(np.array([float(x) for x in line.split()[1:4]]))
        elif line.startswith('f '):
            t += triangles([int(x.split('/')[0]) - 1 for x in line.split()[1:]], v)
    return np.array(v, float).reshape(-1, 3), np.array(t, int).reshape(-1, 3)

def part_mesh(name, part, source):
    out = CACHE / f'{name}-{part}.obj'
    code, text = run(['eval', '--strict', '--part', part, '--out', str(out), str(source)])
    if code or not out.exists(): return part, None, text
    return part, read_obj(out), text

def shade(points, normals, tri, reach):
    """How open each corner is to the sky round it: rays against every triangle, in numpy."""
    n = 28
    k = np.arange(n) + .5
    phi, up = np.pi * (1 + 5 ** .5) * k, 1 - k / n          # cosine-ish spread over a hemisphere
    flat = np.sqrt(1 - up * up)
    local = np.stack([np.cos(phi) * flat, np.sin(phi) * flat, up], 1)
    a, e1, e2 = tri[:, 0], tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]
    open_ = np.zeros(len(points))
    for i in range(len(points)):
        z = normals[i]; x = np.cross(z, [0, 1, 0] if abs(z[1]) < .9 else [1, 0, 0]); x /= np.linalg.norm(x); y = np.cross(z, x)
        d = local @ np.stack([x, y, z]); o = points[i] + z * .03
        near = np.linalg.norm(a - o, axis=1) < reach * 2.2
        A, E1, E2 = a[near], e1[near], e2[near]
        if not len(A): open_[i] = 1; continue
        p = np.cross(d[:, None], E2[None]); det = (E1[None] * p).sum(-1)
        with np.errstate(divide='ignore', invalid='ignore'):
            inv = 1 / det; s = o - A
            u = (s[None] * p).sum(-1) * inv; q = np.cross(s, E1)
            v = (d[:, None] * q[None]).sum(-1) * inv; t = (E2 * q).sum(-1)[None] * inv
            hit = (np.abs(det) > 1e-9) & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > .01) & (t < reach)
        dist = np.where(hit, t, np.inf).min(1)
        open_[i] = np.mean(np.where(np.isinf(dist), 1, .25 * np.minimum(1, dist / reach)) * local[:, 2]) / np.mean(local[:, 2])
    return open_

def build(fn):
    name, parts = fn.__name__, fn()
    text = f'# {name}: written by ../craft.py. x is to the side, y up, z forward. Parts: h hull, t trim, g glow.\n' + '\n'.join(f'{k} = {v}' for k, v in parts.items()) + '\n'
    source = FORMA / f'{name}.forma'
    key = hashlib.sha1((text + VERSION + ('fine' if fn in LANDMARKS else '')).encode()).hexdigest()
    cached = CACHE / f'{name}.pickle'
    source.write_text(text, encoding='utf-8')
    if cached.exists():
        old, data = pickle.loads(cached.read_bytes())
        if old == key: return name, data, ['cached']
    with ThreadPoolExecutor(2) as pool: meshes = list(pool.map(lambda p: part_mesh(name, p, source), parts))
    notes = [f'{p}: {text.strip()[-240:]}' for p, m, text in meshes if m is None or not len(m[1])]
    notes += [f'{p}: not watertight' for p, m, text in meshes if f'- {p}: ' in text and 'WT=ok' not in text.split(f'- {p}: ')[1].split(chr(10))[0]]
    meshes = [(p, m) for p, m, _ in meshes if m is not None and len(m[1])]
    paired = {p for p, e in parts.items() if e.endswith(craft.both)}
    solid = np.concatenate([m[0][m[1]] for p, m in meshes if p[0] != 'g'])
    reach = max(np.ptp(solid.reshape(-1, 3), axis=0)) * .16
    out = []
    for kinds, half in (('ht', 0), ('ht', 1), ('g', 0), ('g', 1)):
        P, N, S, T, count = [], [], [], [], 0
        for p, (v, t) in meshes:
            if p[0] not in kinds or (p in paired) != half: continue
            if half: t = t[v[t][:, :, 0].mean(1) > 0]
            face = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); area = np.linalg.norm(face, axis=1)
            keep = area > 1e-7; t, face, area = t[keep], face[keep], area[keep]
            unit = face / area[:, None]
            # Corners are shared where faces meet smoothly and split where they meet at a crease.
            at = [[] for _ in v]
            for i, tri in enumerate(t):
                for c in tri: at[c].append(i)
            seen = {}
            for i, tri in enumerate(t):
                ids = []
                for c in tri:
                    group = [j for j in at[c] if unit[j] @ unit[i] > CREASE]
                    n = sum(face[j] for j in group); n = n / (np.linalg.norm(n) or 1)
                    k = (c, tuple(np.round(n, 2)))
                    if k not in seen: seen[k] = count; count += 1; P.append(v[c]); N.append(n); S.append(.2 if p[0] == 't' else 1)
                    ids.append(seen[k])
                T.append(ids)
        P, N, S, T = np.array(P, float).reshape(-1, 3), np.array(N, float).reshape(-1, 3), np.array(S, float), np.array(T, int).reshape(-1, 3)
        if kinds == 'ht' and len(P): S = S * (.22 + .78 * np.clip(shade(P, N, solid, reach), 0, 1))
        out.append((P, N, S, T))
    if fn in structures.STRUCTURES + LANDMARKS: out.append(solid_boxes(meshes, paired, *((.4, 45) if fn in LANDMARKS else (1.1, 18))))
    cached.write_bytes(pickle.dumps((key, out)))
    return name, out, notes

def solid_boxes(parts, paired, step, most, smallest=.5):
    """Boxes that fill each separate piece of the h and t parts: a long or curved piece is cut across into slices.
    The landmarks stand at ten times their size and more, so theirs are cut finer, or their corners would stick out of them.
    Mirrored halves are boxed one at a time, or an arch whose halves touch would be filled in."""
    boxes = []
    for p, (v, t) in parts:
        if p[0] not in 'ht': continue
        if p in paired: t = t[v[t][:, :, 0].mean(1) > 0]
        first = len(boxes)
        # Corners that touch belong to one piece.
        _, same = np.unique(np.round(v, 3), axis=0, return_inverse=True); same = same.reshape(-1)
        root = np.arange(same.max() + 1)
        def find(i):
            while root[i] != i: root[i] = root[root[i]]; i = root[i]
            return i
        for a, b, c in same[t]:
            a, b, c = find(a), find(b), find(c); root[b] = a; root[find(c)] = a
        piece = np.array([find(i) for i in same[t[:, 0]]])
        for k in np.unique(piece):
            tri = v[t[piece == k]]; lo, hi = tri.reshape(-1, 3).min(0), tri.reshape(-1, 3).max(0); size = hi - lo
            if size.max() < smallest: continue
            axis = int(size.argmax()); cuts = max(1, min(most, int(np.ceil(size[axis] / step))))
            if np.prod(size) < 1.3 * abs(np.einsum('ij,ij->i', tri[:, 0], np.cross(tri[:, 1], tri[:, 2])).sum() / 6): cuts = 1
            a, b = tri.reshape(-1, 3), tri[:, [1, 2, 0]].reshape(-1, 3); edges = np.linspace(lo[axis], hi[axis], cuts + 1)
            for e0, e1 in zip(edges, edges[1:]):
                points = [a[(a[:, axis] >= e0 - 1e-6) & (a[:, axis] <= e1 + 1e-6)]]
                for e in (e0, e1):
                    da, db = a[:, axis] - e, b[:, axis] - e; cross = da * db < 0
                    points.append(a[cross] + (b[cross] - a[cross]) * (da[cross] / (da[cross] - db[cross]))[:, None])
                points = np.concatenate(points)
                if len(points): boxes.append([*points.min(0), *points.max(0)])
        if p in paired: boxes += [[-x1, y0, z0, -x0, y1, z1] for x0, y0, z0, x1, y1, z1 in boxes[first:]]
    return boxes

def pack(name, meshes, boxes=()):
    b = bytearray([len(name)]) + name.encode()
    every = np.concatenate([m[0] for m in meshes]); every = np.concatenate([every, every * [-1, 1, 1]]); lo, hi = every.min(0), every.max(0)
    b += struct.pack('<6f', *lo, *hi)
    for P, N, S, T in meshes:
        assert len(P) < 65536
        b += struct.pack('<II', len(P), len(T))
        # Corners follow the triangles' own order, stored as steps from the last one: that squeezes far better.
        q = np.round((P - lo) / (hi - lo) * 4095).astype(int)
        for axis in range(3):
            d = np.diff(q[:, axis], prepend=0) & 0xffff; b += (d & 255).astype(np.uint8).tobytes() + (d >> 8).astype(np.uint8).tobytes()
        n = N / np.abs(N).sum(1, keepdims=True); ox, oy = n[:, 0].copy(), n[:, 1].copy(); low = n[:, 2] < 0
        sx, sy = np.where(ox >= 0, 1, -1), np.where(oy >= 0, 1, -1)
        ox2, oy2 = np.where(low, (1 - np.abs(oy)) * sx, ox), np.where(low, (1 - np.abs(ox)) * sy, oy)
        for o in (ox2, oy2): b += np.round((o * .5 + .5) * 255).astype(np.uint8).tobytes()
        b += np.round(np.clip(S, 0, 1) * 255).astype(np.uint8).tobytes()
        i = np.diff(T.reshape(-1), prepend=0) & 0xffff; b += (i & 255).astype(np.uint8).tobytes() + (i >> 8).astype(np.uint8).tobytes()
    b += struct.pack('<H', len(boxes))
    for box in boxes: b += np.clip(np.round((np.array(box) - np.tile(lo, 2)) / np.tile(hi - lo, 2) * 4095), 0, 4095).astype('<u2').tobytes()
    return bytes(b)

if __name__ == '__main__':
    raw, total = bytearray(), 0
    with ProcessPoolExecutor(12) as pool: built = list(pool.map(build, craft.CRAFT + structures.STRUCTURES + LANDMARKS))
    for name, meshes, notes in built:
        meshes, boxes = meshes[:4], (meshes[4] if len(meshes) > 4 else [])
        if boxes: notes = [f'{len(boxes)} solid boxes', *notes]
        a, b, c, d = (len(m[3]) for m in meshes); tris = a + 2 * b, c + 2 * d; total += sum(tris)
        every = np.concatenate([m[0] for m in meshes]); size = np.ptp(np.concatenate([every, every * [-1, 1, 1]]), axis=0)
        print(f'{name:9} {tris[0]:5} + {tris[1]:4} triangles, size {size.round(1)}', *notes, sep='  ', flush=True)
        raw += pack(name, meshes, boxes)
    z = zlib.compressobj(9, zlib.DEFLATED, -15); data = z.compress(bytes(raw)) + z.flush()
    text = base64.b64encode(data).decode()
    (HERE / 'craft.b64').write_text(text)
    print(f'{total} triangles, {len(raw) // 1024} KB raw, {len(text) // 1024} KB packed')
    if '--inject' in sys.argv:
        page = HERE / '..' / '..' / 'play' / 'index.html'; html = page.read_bytes().decode('utf-8')
        head, rest = html.split("const CRAFT_DATA = '", 1); tail = rest.split("'", 1)[1]
        page.write_bytes((head + "const CRAFT_DATA = '" + text + "'" + tail).encode('utf-8')); print('put into play/index.html')
