"""Record the sentences from export-films.mjs with the local Kokoro voice. Nothing leaves this computer. Stops and starts where it left off.
   .tools/natural-voice/bin/python scripts/record-films.py [--limit 20]"""
import argparse,json,os,pathlib,time
ROOT=pathlib.Path(__file__).resolve().parents[1];os.environ['HF_HOME']=str(ROOT/'.tools/huggingface');os.environ['HF_HUB_OFFLINE']='1'
import espeakng_loader
from phonemizer.backend.espeak.wrapper import EspeakWrapper
EspeakWrapper.set_library(espeakng_loader.get_library_path())
from mlx_audio.tts.utils import load_model
import numpy as np,lameenc
import mlx.core as mx
mx.set_cache_limit(128*1024*1024)
a=argparse.ArgumentParser();a.add_argument('--limit',type=int,default=0);a=a.parse_args()
STYLE='kokoro-af_heart-film1';index_path=ROOT/'.generated/film-index.json';index=json.loads(index_path.read_text()) if index_path.exists() else {};out=ROOT/'public/audio'
todo=[s for s in json.loads((ROOT/'.generated/film-voice.json').read_text()) if not(s['id'] in index and (out/(s['id']+'.mp3')).exists())]
if a.limit:todo=todo[:a.limit]
pipe=load_model('mlx-community/Kokoro-82M-bf16')._get_pipeline('a');began=time.time();spoken=0
def save():
    t=index_path.with_suffix('.tmp');t.write_text(json.dumps(index,separators=(',',':')));t.replace(index_path)
for i,s in enumerate(todo):
    x=np.concatenate([np.array(r.audio).reshape(-1) for r in pipe(s['text'],voice='af_heart',speed=.92)])
    if not len(x) or not np.isfinite(x).all():raise ValueError('Bad sound: '+s['text'])
    loud=np.abs(x)>.012;lo,hi=(np.argmax(loud),len(x)-np.argmax(loud[::-1])) if loud.any() else (0,len(x));x=x[max(0,lo-1200):hi+3600]
    e=lameenc.Encoder();e.set_bit_rate(48);e.set_in_sample_rate(24000);e.set_channels(1);e.set_quality(2);d=e.encode((np.clip(x,-1,1)*32767).astype(np.int16).tobytes())+e.flush()
    p=out/(s['id']+'.part');p.write_bytes(d);p.replace(out/(s['id']+'.mp3'));index[s['id']]={'duration':round(len(x)/24000,2),'voice':'kokoro:af_heart','style':STYLE,'approved':True};spoken+=len(x)/24000
    if i%40==39:save();mx.clear_cache()
save();print(len(todo),'recorded,',round(spoken/60,1),'minutes of speech in',round(time.time()-began),'seconds')
