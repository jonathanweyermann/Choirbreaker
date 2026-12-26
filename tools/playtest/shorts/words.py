# Finds when each word of the chosen voice lines is said, for the captions.
#   python words.py <part> <parts>     -> out/shorts-levels/words/<clip>.json
import sys, os, re, json, difflib, pathlib
os.environ['HF_HUB_OFFLINE'] = '1'
from faster_whisper import WhisperModel
here = pathlib.Path(__file__).resolve().parent; root = here.parents[2]; out = here.parent / 'out' / 'shorts-levels' / 'words'; out.mkdir(parents=True, exist_ok=True)
plan = (here / 'plan.mjs').read_text(encoding='utf8'); clips = sorted(set(re.findall(r"'([a-z]+-\d+\w?-[a-z]+)'", plan)))[int(sys.argv[1])::int(sys.argv[2])]
clips = [c for c in clips if not (out / f'{c}.json').exists()]
texts = json.loads((here.parent / 'out' / 'shorts-levels' / 'lines.json').read_text(encoding='utf8'))
model = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=5)
key = lambda w: re.sub(r"[^a-z0-9]", '', w.lower())
for clip in clips:
    heard = [w for s in model.transcribe(str(root / 'play' / 'audio' / f'{clip}.mp3'), beam_size=3, language='en', word_timestamps=True)[0] for w in s.words]
    words = texts[clip]['text'].split(); a, b = [key(w) for w in words], [key(w.word) for w in heard]; when = [None] * len(words)
    for o, i, j, k, l in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if l > k:
            t0, t1 = heard[k].start, heard[l - 1].end
            for n in range(i, j):
                when[n] = [heard[k + n - i].start, heard[k + n - i].end] if o == 'equal' else [t0 + (t1 - t0) * (n - i) / (j - i), t0 + (t1 - t0) * (n - i + 1) / (j - i)]
    for n in range(len(words)):
        if when[n] is None: p = when[n - 1][1] if n else 0; when[n] = [p, p + 0.2]
    (out / f'{clip}.json').write_text(json.dumps({'who': texts[clip]['who'], 'words': [[w, round(float(t[0]), 2), round(float(t[1]), 2)] for w, t in zip(words, when)]}), encoding='utf8')
print(len(clips), 'done')
