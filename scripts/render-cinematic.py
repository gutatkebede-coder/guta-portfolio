"""Generate an original silent, looping parametric-math background."""
from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np, subprocess, math

root = Path(__file__).resolve().parents[1]
w, h, fps, duration = 960, 540, 24, 10
Y, X = np.mgrid[0:h, 0:w]
base = np.zeros((h,w,3), dtype=np.float32)
for c,val in enumerate((13,28,40)):
    base[:,:,c] = val
glow = np.exp(-(((X-720)/420)**2+((Y-220)/300)**2))
for c,val in enumerate((9,18,23)):
    base[:,:,c] += glow*val
base = Image.fromarray(base.astype('uint8'), 'RGB')
# A very sparse fixed coordinate grid and point field.
background = base.copy()
d = ImageDraw.Draw(background)
for x in range(30,w,53):
    d.line((x,0,x,h), fill=(19,39,50), width=1)
for y in range(22,h,53):
    d.line((0,y,w,y), fill=(19,39,50), width=1)
rng = np.random.default_rng(620)
stars = [(float(rng.uniform(40,w-40)),float(rng.uniform(30,h-30)),float(rng.uniform(0,2*math.pi))) for _ in range(65)]
u = np.linspace(0,2*math.pi,361)
cmd=['ffmpeg','-y','-hide_banner','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x{h}','-r',str(fps),'-i','-','-vf','scale=720:-2,fps=18','-an','-c:v','libx264','-preset','slow','-crf','34','-maxrate','290k','-bufsize','580k','-pix_fmt','yuv420p','-movflags','+faststart',str(root/'public/cinematic-math.mp4')]
process=subprocess.Popen(cmd,stdin=subprocess.PIPE)
for k in range(duration*fps):
    phase=2*math.pi*k/(fps*duration)
    image=background.copy()
    d=ImageDraw.Draw(image)
    # Flow lines model the phase of a slowly rotating periodic system.
    for j in range(12):
        x=np.linspace(-90,w+90,132)
        y=h*(.25+j*.047)+27*np.sin(x/160+phase+j*.26)+18*np.sin(x/280-phase*.0+j*.12)
        bright=0.5+0.5*math.sin(phase+j*.55)
        color=(int(29+10*bright),int(76+22*bright),int(85+25*bright))
        d.line(list(zip(x.tolist(),y.tolist())),fill=color,width=1)
    cx=690+22*math.sin(phase); cy=250+12*math.cos(phase)
    for j in range(8):
        shift=phase+j*.21
        x=cx+(164+j*9)*np.cos(u*2+shift)*(.85+.15*np.cos(u*3-shift))
        y=cy+(106+j*5)*np.sin(u*3+shift)*(.9+.1*np.sin(u*2+shift))
        fade=(j/7)
        color=(int(46+14*fade),int(113+15*fade),int(121+15*fade))
        d.line(list(zip(x.tolist(),y.tolist())),fill=color,width=1)
    # Fine points pulse without flashes and reconnect at loop boundary.
    for sx,sy,p in stars:
        pulse=.5+.5*math.sin(phase+p)
        x=sx+2.5*math.cos(phase+p); y=sy+2.5*math.sin(phase+p)
        c=(int(49+25*pulse),int(92+40*pulse),int(100+40*pulse))
        d.ellipse((x-1,y-1,x+1,y+1),fill=c)
    if k==0:
        image.resize((720,406),Image.Resampling.LANCZOS).save(root/'public/cinematic-poster.jpg',quality=70,optimize=True)
    process.stdin.write(image.tobytes())
process.stdin.close()
if process.wait(): raise SystemExit("ffmpeg failed")
