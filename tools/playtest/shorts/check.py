"""Checks finished Shorts: size, length, sound level, no black or frozen stretch, and the itch link on screen in every frame.
    python check.py 01 02 | all
"""
import json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
work = Path(__file__).resolve().parents[1] / 'out' / 'shorts-levels'
shots = json.loads((work / 'shots.json').read_text())
def ff(*args): return subprocess.run(['ffmpeg', '-hide_banner', *args], capture_output=True)
def check(file):
    n, bad = int(file.name[:2]), []
    info = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(file)], capture_output=True).stdout)
    v = next(s for s in info['streams'] if s['codec_type'] == 'video'); a = next((s for s in info['streams'] if s['codec_type'] == 'audio'), None)
    long, total = float(info['format']['duration']), shots[str(n)]['total']
    if (v['width'], v['height'], v['r_frame_rate']) != (1080, 1920, '60/1'): bad.append('picture is %sx%s at %s' % (v['width'], v['height'], v['r_frame_rate']))
    if abs(long - total) > 0.1 or not 10 < long < 59: bad.append(f'length {long:.1f}, planned {total:.1f}')
    if not a: bad.append('no sound')
    # One small strip on the link's frame (top edge at y 150-153), one on the end card's (830-834): both are the same bright cyan.
    out = ff('-i', str(file), '-filter_complex', '[0:v]split=3[a][b][c];[a]crop=600:2:240:151,scale=1:1:flags=area[x];[b]crop=600:2:240:832,scale=1:1:flags=area[y];[x][y]hstack[o];[c]scale=270:-2,blackdetect=d=0.25:pix_th=0.06,freezedetect=n=0.0008:d=0.6[z]', '-map', '[o]', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-', '-map', '[z]', '-f', 'null', '-', '-map', '0:a', '-af', 'ebur128=peak=true', '-f', 'null', '-')
    px, log = out.stdout, out.stderr.decode('utf8', 'replace')
    cyan = lambda i: px[i + 2] > 190 and px[i + 1] > 165 and px[i] < 160
    frames = len(px) // 6; missing = [k / 60 for k in range(frames) if not cyan(6 * k) and not cyan(6 * k + 3)]
    if len(missing) > 12: bad.append(f'link missing in {len(missing)} frames from {missing[0]:.1f} s')
    if frames < long * 60 - 6: bad.append(f'{frames} frames for {long:.1f} s')
    loud = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', log)[-1]); peak = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', log)[-1])
    if not -16 <= loud <= -12.5: bad.append(f'loudness {loud}')
    if peak > -0.5: bad.append(f'peak {peak}')
    for what in ('black_start', 'freeze_start'):
        at = [float(t) for t in re.findall(what + r':\s*([\d.]+)', log) if float(t) < long - 3.6]
        if at: bad.append(f'{what} {at}')
    return f"{file.stem}: {long:.1f} s, {loud} LUFS, {file.stat().st_size / 1e6:.0f} MB, " + ('OK' if not bad else 'PROBLEM: ' + '; '.join(bad))
if __name__ == '__main__':
    want = sys.argv[1:]; files = [f for f in sorted((work / 'final').glob('??-*.mp4')) if '.part' not in f.name and (want == ['all'] or f.name[:2] in want)]
    with ThreadPoolExecutor(3) as pool:
        for line in pool.map(check, files): print(line, flush=True)
