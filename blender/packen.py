"""Ergebnisse fuers Web packen: volle und halbe Groesse. python packen.py VON NACH"""
import sys, os, glob, shutil, numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
v, n = sys.argv[1:3]; R = 6.0
def eins(f):
    k = os.path.basename(f)[:-4]; z = f'{n}/{k}.webp'
    if os.path.exists(z) and os.path.getmtime(z) > os.path.getmtime(f): return
    a = np.load(f)['a'].astype('f4'); a = np.nan_to_num(a); im = Image.fromarray((np.clip(a/R, 0, 1)**(1/2.6)*255+.5).astype('u1')); im.save(z, quality=88 if im.width > 600 else 92, method=5)
    if not k.endswith('_env'): h = a[:a.shape[0]//2*2, :a.shape[1]//2*2]; h = (h[::2, ::2]+h[1::2, ::2]+h[::2, 1::2]+h[1::2, 1::2])/4; Image.fromarray((np.clip(h/R, 0, 1)**(1/2.6)*255+.5).astype('u1')).save(f'{n}/k_{k}.webp', quality=86, method=5)
with ThreadPoolExecutor(2) as p: list(p.map(eins, [f for f in glob.glob(v+'/*.npz') if os.path.basename(f).split('_')[0].split('.')[0] in ('studio', 'aussen', 'diele', 'fern', 'noten', 'keller', 'buero', 'hof')]))
for f in glob.glob(v+'/*.bin'):
    if not f.endswith('/t.bin'): shutil.copy2(f, n)
print({os.path.basename(f): os.path.getsize(f)//1024 for f in sorted(glob.glob(n+'/*'))})
