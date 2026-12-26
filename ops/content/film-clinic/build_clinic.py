import subprocess, json, os, glob
D='/workspace/seera/ops/content/film-clinic'
WAVS=sorted(glob.glob('/downloads/speech-20261226-2016*.wav'))
def dur(f):
    return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]).decode().strip())
d=[dur(w) for w in WAVS]
print('beats', [round(x,2) for x in d], 'sum', round(sum(d),2))
GAP=0.5; HEAD=1.0; TAIL=5.0
# (source, start) video segments for beats 1-6, stills for 7-9
seg_src = {
 1:('video',4.0), 2:('video',9.0), 3:('video',14.5), 4:('video',14.6),
 5:('video',18.0), 6:('video',22.0), 7:('video',24.5), 8:('still',None), 9:('still',None)}
RAW=f'{D}/film_raw.webm'; STILL=f'{D}/last.png'
vdurs=[]
SEGS=[1,2,3,4,5,6,7,8,9,10]
for i in SEGS:
    out=f'{D}/seg{i}.mp4'
    if i==10:
        Dd=3.0
    elif i==1:
        Dd=d[0]+GAP+HEAD
    elif i==9:
        Dd=d[8]+2.0
    else:
        Dd=d[i-1]+GAP
    kind,st = seg_src.get(i,('still2',None))
    z = "min(1+0.0007*on,1.12)" if i%2 else "min(1+0.0005*on,1.10)"
    vf=(f"fps=30,tpad=stop_mode=clone:stop_duration=10,scale=2160:2160:flags=lanczos,"
        f"zoompan=z='{z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1080:fps=30,format=yuv420p")
    if kind=='video':
        cmd=['ffmpeg','-y','-ss',str(st),'-t',str(round(Dd,2)),'-i',RAW]
    elif kind=='still2':
        cmd=['ffmpeg','-y','-loop','1','-t',str(round(Dd,2)),'-i',f'{D}/patients.png']
    else:
        cmd=['ffmpeg','-y','-loop','1','-t',str(round(Dd,2)),'-i',STILL]
    cmd+=['-vf',vf,'-an','-t',str(round(Dd,2)),'-r','30','-c:v','libx264','-crf','20','-preset','veryfast',out]
    subprocess.run(cmd,check=True,capture_output=True)
    vdurs.append(dur(out)); print('seg',i,round(vdurs[-1],2))
# audio
sil_head=f'{D}/sil_head.wav'; sil_gap=f'{D}/sil_gap.wav'; sil_tail=f'{D}/sil_tail.wav'
for f,t in ((sil_head,HEAD),(sil_gap,GAP),(sil_tail,TAIL)):
    subprocess.run(['ffmpeg','-y','-f','lavfi','-i','anullsrc=r=24000:cl=mono','-t',str(t),f],check=True,capture_output=True)
alist=[]
for i in range(1,10):
    if i==1: alist.append(sil_head)
    alist.append(WAVS[i-1])
    alist.append(sil_tail if i==9 else sil_gap)
open(f'{D}/alist.txt','w').write(''.join(f"file '{a}'\n" for a in alist))
subprocess.run(['ffmpeg','-y','-f','concat','-safe','0','-i',f'{D}/alist.txt','-c','copy',f'{D}/audio.wav'],check=True,capture_output=True)
print('audio', round(dur(f'{D}/audio.wav'),2), 'video', round(sum(vdurs),2))
vlist=''.join(f"file '{D}/seg{i}.mp4'\n" for i in SEGS)
open(f'{D}/vlist.txt','w').write(vlist)
subprocess.run(['ffmpeg','-y','-f','concat','-safe','0','-i',f'{D}/vlist.txt','-i',f'{D}/audio.wav',
 '-c:v','libx264','-crf','20','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest',
 f'{D}/seera-clinic-45s.mp4'],check=True,capture_output=True)
print('final', round(dur(f'{D}/seera-clinic-45s.mp4'),2), os.path.getsize(f'{D}/seera-clinic-45s.mp4'))
