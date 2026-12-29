"""Render an original silent 12-second seamless mathematical aurora."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import math
import numpy as np
import subprocess

root=Path(__file__).resolve().parents[1]
W,H,FPS,DURATION=960,540,24,12
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
x=xx/(W-1)
y=yy/(H-1)
rng=np.random.default_rng(902)
stars=[(float(rng.uniform(.15,1)),float(rng.uniform(.04,.96)),float(rng.uniform(0,math.tau)),float(rng.uniform(.6,1.8))) for _ in range(115)]
u=np.linspace(0,math.tau,420)
t=np.linspace(-.18,1.18,260)
args=['ffmpeg','-y','-hide_banner','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-vf','scale=720:-2,fps=20','-an','-c:v','libx264','-preset','slow','-crf','29','-maxrate','500k','-bufsize','1000k','-pix_fmt','yuv420p','-movflags','+faststart',str(root/'public/cinematic-aurora.mp4')]
enc=subprocess.Popen(args,stdin=subprocess.PIPE)
for k in range(FPS*DURATION):
 p=math.tau*k/(FPS*DURATION)
 base=np.zeros((H,W,3),dtype=np.float32)
 base[:]=(7,18,31)
 # Flowing luminous spectral fields, intentionally brighter to the right.
 for cx,cy,sx,sy,color in [
   (.84+.09*math.sin(p),.40+.11*math.cos(p),.32,.42,(7,33,47)),
   (.60+.10*math.cos(p),.76+.08*math.sin(p),.40,.26,(11,37,40)),
   (.91+.07*math.cos(p),.18+.09*math.sin(p),.23,.27,(22,13,31)),
   (.76+.04*math.sin(p),.64+.1*math.cos(p),.31,.28,(27,25,9))
 ]:
  weight=np.exp(-(((x-cx)/sx)**2+((y-cy)/sy)**2))*np.clip(.18+.82*x,0,1)
  base+=weight[:,:,None]*np.array(color,dtype=np.float32)
 # Gaussian aurora curtains along moving sinusoidal trajectories.
 for j in range(3):
  curve=.67-.22*x+.125*np.sin(2*math.pi*(x*.87)+p+j*.9)+.045*np.cos(x*15-p*1+j*.5)+j*.06
  width=.045+.015*j
  q=np.exp(-((y-curve)/width)**2)*np.exp(-((x-.8)/.60)**2)*(.45+.55*x)
  base+=q[:,:,None]*np.array([(9,30,31),(26,18,6),(8,23,36)][j],dtype=np.float32)
 scene=Image.fromarray(np.clip(base,0,255).astype(np.uint8),'RGB')
 bands=Image.new('RGB',(W,H)); d=ImageDraw.Draw(bands)
 for j in range(22):
  w=j/21
  yyline=.69-.20*t+.135*np.sin(math.tau*t*.90+p+w*.95)+.048*np.cos(t*13-p+w*.7)+(w-.5)*.11
  xxline=t*W
  c=(int(30+55*w),int(95+78*w),int(130+56*w))
  if j%8==0:
   c=(155,121,64)
  d.line(list(zip(xxline.tolist(),(yyline*H).tolist())),fill=c,width=1 if j%5 else 2)
 # Filigree orbital trails make a mathematical sculpture, with perspective.
 cx=(.82+.035*math.sin(p))*W; cy=(.46+.05*math.cos(p))*H
 for j in range(15):
  tilt=p*.0+j*.14
  angle=.25*math.sin(p)+j*.075
  radius=142+j*3.8
  xp=radius*np.cos(u+tilt)+24*np.cos(3*u-p+j*.16)
  yp=(radius*.52)*np.sin(u+tilt)+34*np.sin(2*u+p+j*.23)
  rx=xp*np.cos(angle)-yp*np.sin(angle)
  ry=xp*np.sin(angle)+yp*np.cos(angle)
  col=(int(65+6*j),int(132+3*j),int(142+3*j))
  if j>=12: col=(170+j*2,128+j,64+j)
  pts=list(zip((cx+rx).tolist(),(cy+ry).tolist()))
  d.line(pts,fill=col,width=1 if j%4 else 2)
 # Small luminous motion particles, each completes its own periodic loop.
 for sx,sy,offset,size in stars:
  px=(sx+.009*math.cos(p+offset))*W; py=(sy+.012*math.sin(p+offset))*H
  pulse=.55+.35*math.sin(p+offset)
  color=(int(60* pulse),int(150*pulse),int(175*pulse))
  if offset<1.8: color=(int(226*pulse),int(172*pulse),int(94*pulse))
  r=size*(.7+.3*pulse)
  d.ellipse((px-r,py-r,px+r,py+r),fill=color)
 # Soft optical glow plus crisp strands, weighted away from text.
 broad=bands.filter(ImageFilter.GaussianBlur(13))
 close=bands.filter(ImageFilter.GaussianBlur(3))
 scene=ImageChops.screen(scene, broad.point(lambda v:min(255,int(v*1.8))))
 scene=ImageChops.screen(scene, close.point(lambda v:min(255,int(v*.8))))
 scene=ImageChops.screen(scene, bands.point(lambda v:int(v*.72)))
 if k==0:
  scene.resize((720,406),Image.Resampling.LANCZOS).save(root/'public/cinematic-aurora.jpg',quality=75,optimize=True)
 enc.stdin.write(scene.tobytes())
enc.stdin.close()
if enc.wait(): raise SystemExit('ffmpeg failed')
