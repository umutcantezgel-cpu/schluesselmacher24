"""Sprachaufnahme mit den Katalogstimmen aus Stimmwerk (Qwen3-TTS Base, Anker je Stimme), stapelweise."""
import json, os, sys, time, yaml, torch, soundfile as sf
torch.set_num_threads(int(os.environ.get('F', '4')))
from qwen_tts import Qwen3TTSModel
from huggingface_hub import snapshot_download
V = '/home/user/sprache-und-wort/voices'; H = os.path.dirname(os.path.abspath(__file__)); SEED = int(os.environ.get('SEED', '7')); B = int(os.environ.get('B', '6'))
m = Qwen3TTSModel.from_pretrained(snapshot_download('Qwen/Qwen3-TTS-12Hz-0.6B-Base', revision='5d83992436eae1d760afd27aff78a71d676296fc', local_files_only=True), device_map='cpu', dtype=torch.bfloat16)
q = json.load(open(H + '/tts/sag.json')); ziel = H + '/tts/roh'; os.makedirs(ziel, exist_ok=True)
nur = sys.argv[1:]; offen = [(k, w, t) for k, (w, t) in q.items() if not os.path.exists(f'{ziel}/{k}.wav') and (not nur or k in nur)]
print('offen', len(offen), flush=True)
for stimme in ['jonas', 'thomas', 'lena', 'mila', 'sabine', 'finn']:
    teil = sorted([x for x in offen if x[1] == stimme], key=lambda x: len(x[2]))
    if not teil: continue
    y = yaml.safe_load(open(f'{V}/{stimme}/voice.yaml'))['anchors']['de']; a, sr = sf.read(f'{V}/{stimme}/{y["file"]}')
    p = m.create_voice_clone_prompt(ref_audio=(a, sr), ref_text=y['text'])
    for i in range(0, len(teil), B):
        s = teil[i:i + B]; t0 = time.time(); torch.manual_seed(SEED)
        w, sr2 = m.generate_voice_clone(text=[x[2] for x in s], language=['German'] * len(s), voice_clone_prompt=p, max_new_tokens=int(max(len(x[2]) for x in s) * 1.3 + 40))
        for x, au in zip(s, w): sf.write(f'{ziel}/{x[0]}.wav', au, sr2)
        d = sum(len(au) for au in w) / sr2; print(stimme, [x[0] for x in s], f'{d:.1f} s Ton in {time.time() - t0:.0f} s', flush=True)
print('SPRACHE FERTIG', flush=True)
