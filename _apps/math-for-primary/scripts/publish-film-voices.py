"""Put the finished recordings into the app, and set aside clips nothing uses: python3 scripts/publish-film-voices.py"""
import json,os,shutil
want=[s['id'] for s in json.load(open('.generated/film-voice.json'))];have=json.load(open('.generated/film-index.json'));ok=[i for i in want if i in have and os.path.exists(f'public/audio/{i}.mp3')]
json.dump({'voice':'kokoro:af_heart','style':'kokoro-af_heart-film1','clips':' '.join(ok)},open('src/media/film-voices.json','w'),separators=(',',':'))
keep=set(ok)|set(json.load(open('src/media/narration-index.json')))|set(json.load(open('src/demo/demo-voices.json'))['clips'].split());os.makedirs('.recovery/audio-unused',exist_ok=True);n=0
for f in os.listdir('public/audio'):
    if f.endswith('.mp3') and f[:-4] not in keep:shutil.move('public/audio/'+f,'.recovery/audio-unused/'+f);n+=1
size=sum(os.path.getsize('public/audio/'+f) for f in os.listdir('public/audio'));print(f'{len(ok)} of {len(want)} sentences have a voice; {n} unused clips set aside; {size/1e6:.0f} MB of sound')
