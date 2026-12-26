"""Makes the sounds of the child's own car from public-domain (CC0) recordings on OpenGameArt; sources are listed in public/models/CREDITS.txt.
Six loops of the same engine, from idling to fast, whose ends run into their beginnings in step with the pistons, so that nothing clicks;
the tyres on the road; and starting, stopping, doors and the handbrake. Needs numpy and a Mac:
python3 -I scripts/build-car-sounds.py <folder with 44.1 kHz 16-bit mono .wav files>"""
import sys,site;sys.path.append(site.getusersitepackages())
import json,os,struct,subprocess,tempfile
import numpy as np
SRC,OUT,R,LAP=sys.argv[1],'public/sounds/world',44100,.1
rng=np.random.default_rng(7)
def read(n):
    b=open(os.path.join(SRC,n+'.wav'),'rb').read();z=b[b.find(b'data')+8:];return np.frombuffer(z[:len(z)//2*2],dtype='<i2').astype(float)/32768
def band(a,lo,hi,soft=.35):
    """Keeps what lies between two pitches, with soft edges."""
    F=np.fft.rfft(a);f=np.maximum(np.fft.rfftfreq(len(a),1/R),1);F*=1/(1+np.exp(-np.log2(f/lo)/soft*4))/(1+np.exp(np.log2(f/hi)/soft*4));return np.fft.irfft(F,len(a))
def at(a,rate):x=np.arange(0,len(a)-1,rate);return np.interp(x,np.arange(len(a)),a)
def loud(a,db,cap=.9):return a*min(10**(db/20)/np.sqrt((a**2).mean()+1e-12),cap/np.abs(a).max())
def seam(a,fade=.3):
    """The end melts into the beginning at the place where both swing together."""
    n=int(fade*R);head=a[:n];best=(-9,0)
    for cut in range(0,int(.06*R),8):
        t=a[len(a)-n-cut:len(a)-cut];c=float((t*head).sum()/np.sqrt((t**2).sum()*(head**2).sum()+1e-12));best=max(best,(c,cut))
    c,cut=best;m=len(a)-n-cut;k=np.linspace(0,1,n);w1=np.sqrt(k),np.sqrt(1-k)
    o=a[:m].copy();mixed=head*w1[0]+a[m:m+n]*w1[1];mixed/=np.sqrt(1+2*max(0,c)*w1[0]*w1[1]);o[:n]=mixed;return o,c
def pitch(a,lo,hi):
    a=a-a.mean();N=1<<int(np.ceil(np.log2(len(a)*2)));F=np.fft.rfft(a,N);f=np.fft.rfftfreq(N,1/R);F[(f<25)|(f>1500)]=0;s=np.fft.irfft(np.abs(F)**2);i=int(R/hi)+s[int(R/hi):int(R/lo)].argmax();return R/i
def steady(a,lo,hi,to):
    """Takes the slow climb out of a recording, so that it stays on one pitch."""
    w=int(.3*R);ts=np.arange(0,len(a)-w,int(.1*R));p=np.array([pitch(a[t:t+w],lo,hi) for t in ts]);fit=np.polyval(np.polyfit(ts+w/2,p,2),np.arange(len(a)));print('  pitch',p.round(1))
    pos=np.concatenate([[0],np.cumsum(fit/to)]);return np.interp(np.arange(0,pos[-1]),pos[:-1],a)
loops=json.load(open(f'{OUT}/loops.json'))
def save(name,chs,kbps,loop=False):
    if loop:loops[name]=round(len(chs[0])/R,6);l=int(LAP*R);chs=[np.concatenate([np.resize(c,len(c)*3)[len(c)-l:len(c)],c,c[:l]]) for c in chs]
    d=(np.clip(np.stack(chs,1),-1,1)*32767).astype('<i2').tobytes();n=len(chs)
    with tempfile.NamedTemporaryFile(suffix='.wav') as t:
        t.write(b'RIFF'+struct.pack('<I',36+len(d))+b'WAVEfmt '+struct.pack('<IHHIIHH',16,1,n,R,R*n*2,n*2,16)+b'data'+struct.pack('<I',len(d))+d);t.flush();subprocess.run(['afconvert','-f','m4af','-d','aac','-b',str(kbps*1000),t.name,f'{OUT}/{name}.m4a'],check=True)
idle=band(read('Car_Engine_Loop_2'),28,1500);run=band(read('Car_Engine_Loop'),30,3600);full=read('car-1-1__car1');full=band(full[int(6.95*R):int(8.75*R)],34,4200)
full=steady(full,70,110,87.);IDLE,RUN,FULL=43.7,82.,87.
# The firing of the engine in each loop, in beats a second. noise.ts knows the same six numbers.
FIRE=[26,40,58,82,112,150];BLEND=[(1,0,0),(1,.25,0),(.55,.8,.35),(.2,.85,.75),(0,.8,1),(0,.7,1)]
for i,(f,(a,b,c)) in enumerate(zip(FIRE,BLEND)):
    parts=[]
    for s,base,g in ((idle,IDLE,a),(run,RUN,b),(full,FULL,c)):
        if g:o,q=seam(at(s,f/base));parts.append((loud(o,-20),g,q))
    n=max(len(o) for o,_,_ in parts);n=int(max(n,1.6*R));mix=np.zeros(n)
    # Every part goes round a whole number of times, so all of them end together.
    for o,g,_ in parts:k=max(1,round(n/len(o)));mix+=g*np.interp(np.arange(n)*(len(o)*k/n),np.arange(len(o)*k+1),np.resize(o,len(o)*k+1))
    save(f'engine{i}',[loud(mix,-20)],72,True);print(f'engine{i}',f,'seams',[round(q,2) for *_,q in parts],round(n/R,2),'s')
def noise(secs):return rng.standard_normal(int(secs*R))
def swell(n,every,deep):k=max(2,int(n/R/every));p=1+deep*rng.uniform(-1,1,k);x=np.linspace(0,k,n);return np.interp(x,np.arange(k+1),np.append(p,p[0]))
# Rubber on the road: a wide, low hush with a little hum in it, different on the left and on the right.
road=[]
for _ in range(2):a=noise(5.3);a=band(a,140,900,.8)+.45*band(a,420,640,.3)+.12*band(a,1200,3600,.8);o,_q=seam(a*swell(len(a),.22,.14),.3);road.append(loud(o,-22))
m=min(map(len,road));s2=[seam(r[:m],.2)[0] for r in road];k=min(map(len,s2));save('road',[x[:k] for x in s2],88,True)
# Tyres that hold on in a hard turn or while braking: the hush gets a voice, but never a scream.
g=[]
for _ in range(2):a=noise(3.3);a=band(a,380,1500,.6)+1.1*band(a,690,820,.12)*swell(len(a),.05,.5);o,_q=seam(a,.2);g.append(loud(o,-22))
m=min(map(len,g));s2=[seam(r[:m],.2)[0] for r in g];k=min(map(len,s2));save('grip',[x[:k] for x in s2],80,True)
# The boost: a rush of burning gas, low and wide, with a flutter in it.
j=[]
for _ in range(2):a=noise(3.3);a=(band(a,60,420,.7)*1.5+.5*band(a,420,2600,.9))*swell(len(a),.035,.45);o,_q=seam(a,.25);j.append(loud(o,-17))
m=min(map(len,j));s2=[seam(r[:m],.2)[0] for r in j];k=min(map(len,s2));save('jet',[x[:k] for x in s2],80,True)
def shot(name,src,db,start=0,secs=9,lo=45,hi=9000):
    a=band(read(src),lo,hi)[int(start*R):int((start+secs)*R)].copy();i=int(.006*R);o=int(.08*R);a[:i]*=np.linspace(0,1,i);a[-o:]*=np.linspace(1,0,o)**2;a=loud(a,db,.8);save(name,[a],64)
shot('start','Car_Engine_Start_Up',-21);shot('off','Car_Engine_Turning_Off',-25);shot('door1','Car_Door_Open',-24);shot('door2','Car_Door_Close',-21);shot('brake','Car_Parking_Brake',-25)
json.dump(loops,open(f'{OUT}/loops.json','w'),separators=(',',':'))
