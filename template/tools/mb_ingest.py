# Ingest an episode's MP3 + SRT for the Mahabharata engine.
# usage: python tools/mb_ingest.py public/mb/ep01/voice.mp3 public/mb/ep01/voice.srt src/mb/episodes/ep01/ingest.json [--fps 30]
# Writes {dur, fps, rms[], caps[{s,e,t,who?}]}. A cue that starts with "Name:" gets who=Name (speaker for lip-sync).
# The SRT is the source of truth for story beats; scenes are staged against these timings.
import json, re, subprocess, sys
import numpy as np

args = [a for a in sys.argv[1:] if not a.startswith('--')]
fps = 30
if '--fps' in sys.argv:
    fps = int(sys.argv[sys.argv.index('--fps') + 1]); args = [a for a in args if a != str(fps)]
mp3, srt, out = args[:3]

SR = fps * 1000
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
a = np.frombuffer(raw, dtype=np.float32)
n = len(a) // 1000
r = np.sqrt(np.mean(a[: n * 1000].reshape(n, 1000) ** 2, axis=1)) if n else np.zeros(0)
r = r / max(float(r.max()) if n else 1.0, 1e-9)

def tc(s):
    m = re.search(r'(\d+):(\d+):(\d+)[,.](\d+)', s)
    return int(m[1]) * 3600 + int(m[2]) * 60 + int(m[3]) + int(m[4]) / 1000 if m else 0.0

caps = []
text = open(srt, encoding='utf-8-sig').read().replace('\r', '')
for block in re.split(r'\n\s*\n', text):
    lines = [l for l in block.split('\n') if l.strip()]
    ti = next((i for i, l in enumerate(lines) if '-->' in l), -1)
    if ti < 0:
        continue
    s, e = lines[ti].split('-->')
    body = '\n'.join(lines[ti + 1:]).strip()
    cap = {'s': round(tc(s), 3), 'e': round(tc(e), 3), 't': body}
    m = re.match(r"^([A-Za-zऀ-ॿঀ-৿ .'-]{2,24}):\s*", body)
    if m:
        cap['who'] = m[1].strip(); cap['t'] = body[m.end():]
    caps.append(cap)

json.dump({'dur': round(len(a) / SR, 3), 'fps': fps, 'rms': [round(float(x), 3) for x in r], 'caps': caps}, open(out, 'w', encoding='utf-8'), ensure_ascii=False)
print(f'{out}: {len(a) / SR:.2f}s, {n} rms frames, {len(caps)} captions')
