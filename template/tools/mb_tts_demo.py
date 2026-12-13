# Build a TEST narration track + SRT with Windows System.Speech (offline), for engine QA only.
# Real episodes supply their own MP3 + SRT; this just produces a synced pair to test the pipeline.
# usage: python tools/mb_tts_demo.py public/mb/gita
import json, os, subprocess, sys, tempfile

out_dir = sys.argv[1]
os.makedirs(out_dir, exist_ok=True)
LINES = [  # (speaker, voice, pitch factor, text) — canonical opening of the Bhagavad Gita, paraphrased
    ('', 'Microsoft Hazel Desktop', 1.0, 'On the field of Kurukshetra, two great armies stood ready for battle.'),
    ('Arjuna', 'Microsoft David Desktop', 1.04, 'Krishna, drive my chariot between the two armies.'),
    ('', 'Microsoft Hazel Desktop', 1.0, 'Krishna drove the chariot forward, and halted it before Bhishma and Drona.'),
    ('Arjuna', 'Microsoft David Desktop', 1.04, 'These are my teachers, and my own kinsmen. Krishna, I will not fight.'),
    ('Krishna', 'Microsoft David Desktop', 0.86, 'Stand up, Arjuna. Give up this weakness, and do your duty.'),
]
GAP, LEAD, TAIL = 0.55, 0.4, 1.0
tmp = tempfile.mkdtemp()
clips = []
for i, (who, voice, pitch, text) in enumerate(LINES):
    raw = os.path.join(tmp, f'r{i}.wav'); wav = os.path.join(tmp, f'c{i}.wav')
    ps = (f"Add-Type -AssemblyName System.Speech; $s=New-Object System.Speech.Synthesis.SpeechSynthesizer; "
          f"$s.SelectVoice('{voice}'); $s.Rate=-1; $s.SetOutputToWaveFile('{raw}'); $s.Speak(\"{text}\"); $s.Dispose()")
    subprocess.run(['powershell', '-NoProfile', '-Command', ps], check=True)
    af = f'asetrate=22050*{pitch},aresample=44100,atempo={1/pitch:.4f}' if pitch != 1.0 else 'aresample=44100'
    # trim leading/trailing silence so caption timings hug the speech
    af += ',silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', af, '-ac', '1', '-ar', '44100', wav], check=True)
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav], capture_output=True, text=True).stdout)
    clips.append((who, text, wav, d))

# assemble with silences, write SRT
parts, t, srt = [], LEAD, []
sil = lambda d: f'anullsrc=r=44100:cl=mono:d={d:.3f}'
inputs, filt, n = [], [], 0
def add_sil(d):
    global n
    inputs.extend(['-f', 'lavfi', '-t', f'{d:.3f}', '-i', 'anullsrc=r=44100:cl=mono']); n += 1
add_sil(LEAD)
for i, (who, text, wav, d) in enumerate(clips):
    inputs.extend(['-i', wav]); n += 1
    s, e = t, t + d
    tc = lambda x: f'{int(x // 3600):02d}:{int(x % 3600 // 60):02d}:{int(x % 60):02d},{int(round((x % 1) * 1000)) % 1000:03d}'
    srt.append(f'{i + 1}\n{tc(s)} --> {tc(e)}\n{(who + ": ") if who else ""}{text}\n')
    t = e
    gap = TAIL if i == len(clips) - 1 else GAP
    add_sil(gap); t += gap
mp3 = os.path.join(out_dir, 'voice.mp3')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ''.join(f'[{k}:a]' for k in range(n)) + f'concat=n={n}:v=0:a=1[a]', '-map', '[a]', '-c:a', 'libmp3lame', '-b:a', '160k', mp3], check=True)
open(os.path.join(out_dir, 'voice.srt'), 'w', encoding='utf-8').write('\n'.join(srt))
print(mp3, f'{t:.2f}s', len(clips), 'lines')
