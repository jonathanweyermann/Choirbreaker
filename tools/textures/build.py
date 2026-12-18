"""Sculpts the surfaces in reliefs.py with Forma and packs them into the game.

  python build.py            runs Forma on every piece, writes forma/<tile>.forma and reliefs.b64
  python build.py --inject   also puts reliefs.b64 into ../../play/index.html

Needs `forma` on the PATH (github.com/wrong-nebula/forma) and numpy. The game draws each tile from above into height,
colour and glow when a sector first needs it, so no pictures are stored: only the shapes.
"""
import base64, hashlib, struct, subprocess, sys, tempfile, zlib
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
import kit, reliefs

HERE = Path(__file__).parent; CACHE, FORMA = HERE / '.cache', HERE / 'forma'
CACHE.mkdir(exist_ok=True); FORMA.mkdir(exist_ok=True)

def shape(expr):
    out = CACHE / (hashlib.sha1(expr.encode()).hexdigest() + '.obj')
    if not out.exists():
        source = out.with_suffix('.forma'); source.write_text('a = ' + expr + '\n')
        r = subprocess.run(['forma', 'eval', '--strict', '--part', 'a', '--out', str(out), str(source)], capture_output=True, text=True, encoding='utf-8'); source.unlink()
        if r.returncode or not out.exists(): return None, (r.stdout + r.stderr).strip()[-200:]
    v, t = [], []
    for line in out.read_text().splitlines():
        if line.startswith('v '): v.append([float(x) for x in line.split()[1:4]])
        elif line.startswith('f '):
            i = [int(x.split('/')[0]) - 1 for x in line.split()[1:]]; t += [[i[0], i[k], i[k + 1]] for k in range(1, len(i) - 1)]
    v, t = np.array(v), np.array(t)
    # Only what can be seen from above is kept.
    n = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); t = t[n[:, 2] > 1e-4 * np.maximum(np.linalg.norm(n, axis=1), 1e-9)]
    q = np.round(v * 256).astype(int); used, t = np.unique(t, return_inverse=True); t = t.reshape(-1, 3)
    q, back = np.unique(q[used], axis=0, return_inverse=True); t = back.reshape(-1)[t]
    t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]
    return (q, t), ''

def steps(a): d = np.diff(np.asarray(a, int).reshape(-1), prepend=0) & 0xffff; return (d & 255).astype(np.uint8).tobytes() + (d >> 8).astype(np.uint8).tobytes()

if __name__ == '__main__':
    tiles = list(kit.TILES.values())
    for t in tiles:                                     # the same shape in the same material is stored once, with all its places
        same = {}
        for m, e, at in t.pieces: same.setdefault((m, e), []).extend(at)
        t.pieces = [(m, e, at) for (m, e), at in same.items()]
    every = {e for t in tiles for _, e, _ in t.pieces}; bad = 0
    with ThreadPoolExecutor(6) as pool: meshes = dict(zip(every, pool.map(shape, every)))
    raw = bytearray([len(tiles)])
    for t in tiles:
        (FORMA / f'{t.name}.forma').write_text(f'# {t.name}: written by ../reliefs.py; {t.w} x {t.h} units\n' + ''.join(f'{m}{i} = {e}\n' for i, (m, e, _) in enumerate(t.pieces)), encoding='utf-8')
        good = [(m, meshes[e][0], at) for m, e, at in t.pieces if meshes[e][0] is not None]
        for m, e, _ in t.pieces:
            if meshes[e][0] is None: bad += 1; print('FAILED', t.name, m, e[:90], meshes[e][1])
        start = len(raw); raw += bytes([len(t.name)]) + t.name.encode() + struct.pack('<BBH', t.w, t.h, len(good)); tris = 0
        for m, (v, i), at in good:
            a = np.array([(x * 256, y * 256, z * 256, round(turn / 360 * 256) % 256, np.clip(s * 64, 1, 255), np.clip(tone, -.5, .5) * 254) for x, y, z, turn, s, tone in at]).round().astype(int)
            tris += len(i) * len(a); raw += struct.pack('<BHHH', ord(m), len(v), len(i), len(a))
            for k in range(3): raw += steps(v[:, k])
            raw += steps(i)
            for k in range(3): raw += steps(a[:, k])
            for k in range(3, 6): raw += (a[:, k] & 255).astype(np.uint8).tobytes()
        print(f'{t.name:14} {len(good):4} pieces {tris:6} triangles {(len(raw) - start) / 1024:6.1f} KB raw')
    z = zlib.compressobj(9, zlib.DEFLATED, -15); data = base64.b64encode(z.compress(bytes(raw)) + z.flush()).decode()
    (HERE / 'reliefs.b64').write_text(data); print(f'{len(tiles)} tiles, {len(raw) // 1024} KB raw, {len(data) // 1024} KB packed, {bad} failed')
    if '--inject' in sys.argv:
        page = HERE / '../../play/index.html'; html = page.read_bytes().decode('utf-8'); head, rest = html.split("const RELIEF_DATA = '", 1)
        page.write_bytes((head + "const RELIEF_DATA = '" + data + "'" + rest.split("'", 1)[1]).encode('utf-8')); print('put into play/index.html')
