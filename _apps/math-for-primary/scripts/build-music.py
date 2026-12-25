"""Makes the music of the open world from free (CC0) recordings; sources are listed in public/models/CREDITS.txt.
Every track gets the same loudness, short loops are played twice, and each one ends softly. Needs numpy and a Mac:
python3 -I scripts/build-music.py <folder with 44.1 kHz 16-bit stereo .wav files>"""
import sys,site;sys.path.append(site.getusersitepackages())
import os,struct,subprocess,tempfile
import numpy as np
SRC,OUT,R=sys.argv[1],'public/sounds/music',44100;os.makedirs(OUT,exist_ok=True);total=0
for f in sorted(os.listdir(SRC)):
    if not f.endswith('.wav'):continue
    b=open(os.path.join(SRC,f),'rb').read();z=b[b.find(b'data')+8:];a=np.frombuffer(z[:len(z)//4*4],dtype='<i2').astype(np.float32).reshape(-1,2)/32768
    loud=np.abs(a).max(1)>.004;a=a[loud.argmax():len(a)-loud[::-1].argmax()]
    if len(a)<80*R and not f.startswith('bach'):a=np.concatenate([a,a])
    # Loudness of the fuller parts, so that quiet openings do not count.
    w=R//2;p=np.sort((a[:len(a)//w*w]**2).mean(1).reshape(-1,w).mean(1));g=min(10**(-19/20)/np.sqrt(p[len(p)//3:].mean()+1e-9),.92/np.abs(a).max());a=a*g
    i,o=int(.25*R),int((1.2 if f.startswith('bach') else 4)*R);a[:i]*=np.linspace(0,1,i)[:,None];a[-o:]*=(np.linspace(1,0,o)**1.5)[:,None]
    d=(a*32767).astype('<i2').tobytes();name=f'{OUT}/{f[:-4]}.m4a'
    with tempfile.NamedTemporaryFile(suffix='.wav') as t:
        t.write(b'RIFF'+struct.pack('<I',36+len(d))+b'WAVEfmt '+struct.pack('<IHHIIHH',16,1,2,R,R*4,4,16)+b'data'+struct.pack('<I',len(d))+d);t.flush();subprocess.run(['afconvert','-f','m4af','-d','aac','-b','80000','-q','127',t.name,name],check=True)
    n=os.path.getsize(name);total+=n;print(f"{f[:-4]:22}{len(a)/R:6.0f} s {n/1e6:5.2f} MB  gain {20*np.log10(g):5.1f} dB")
print(f'{total/1e6:.1f} MB')
