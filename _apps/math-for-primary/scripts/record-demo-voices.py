"""Record the demonstration sentences on this computer: .tools/natural-voice/bin/python scripts/record-demo-voices.py
Safe to stop and start again: finished clips are kept. --publish only writes the list the app reads."""
import os,json,pathlib,sys,time
ROOT=pathlib.Path(__file__).resolve().parents[1];OUT=ROOT/'public/audio';LIST=ROOT/'.generated/demo-voice.json'
want=json.loads(LIST.read_text());other=set(json.loads((ROOT/'src/media/narration-index.json').read_text()))|set(json.loads((ROOT/'src/media/film-voices.json').read_text())['clips'].split())
todo=[s for s in want if s['id'] not in other and not (OUT/(s['id']+'.mp3')).exists()]
def publish():
    ok=[s['id'] for s in want if s['id'] not in other and (OUT/(s['id']+'.mp3')).exists()]
    (ROOT/'src/demo/demo-voices.json').write_text(json.dumps({'clips':' '.join(ok)}));size=sum((OUT/(i+'.mp3')).stat().st_size for i in ok)
    print(f'{len(ok)} clips in the app, {size/1e6:.0f} MB; {len(want)-len(ok)} shared or missing',flush=True)
if '--publish' in sys.argv:publish();sys.exit()
part,parts=(int(sys.argv[sys.argv.index('--part')+1]),int(sys.argv[sys.argv.index('--part')+2])) if '--part' in sys.argv else (0,1)
limit=int(sys.argv[sys.argv.index('--limit')+1]) if '--limit' in sys.argv else 10**9
todo=todo[part::parts][:limit]
os.environ['HF_HOME']=str(ROOT/'.tools/huggingface');os.environ['HF_HUB_OFFLINE']='1'
import espeakng_loader
from phonemizer.backend.espeak.wrapper import EspeakWrapper
EspeakWrapper.set_library(espeakng_loader.get_library_path())
from mlx_audio.tts.utils import load_model
import numpy as np,lameenc
import mlx.core as mx
mx.set_cache_limit(128*1024*1024);mx.set_memory_limit(2*1024*1024*1024)
model=load_model('mlx-community/Kokoro-82M-bf16');pipe=model._get_pipeline('a');began=time.time();heard=0.
for n,s in enumerate(todo):
    audio=np.concatenate([np.array(r.audio).reshape(-1) for r in pipe(s['text'],voice='af_heart',speed=.95)])
    if not len(audio) or not np.isfinite(audio).all():print('skipped',s['id'],flush=True);continue
    loud=np.where(np.abs(audio)>.004)[0]
    if not len(loud):print('silent',s['id'],flush=True);continue
    audio=audio[max(0,loud[0]-1200):loud[-1]+3600];heard+=len(audio)/24000
    e=lameenc.Encoder();e.set_bit_rate(32);e.set_in_sample_rate(24000);e.set_channels(1);e.set_quality(2);e.silence()
    data=e.encode((np.clip(audio,-1,1)*32767).astype(np.int16).tobytes())+e.flush();temp=OUT/(s['id']+'.part');temp.write_bytes(data);temp.replace(OUT/(s['id']+'.mp3'))
    if n%200==199:print(f'{n+1}/{len(todo)} · {heard/60:.0f} min of voice · {time.time()-began:.0f}s',flush=True)
print(f'done {len(todo)} · {heard:.0f}s of voice in {time.time()-began:.0f}s',flush=True)
