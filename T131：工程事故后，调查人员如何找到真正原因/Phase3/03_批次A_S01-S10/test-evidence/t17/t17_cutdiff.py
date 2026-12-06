import numpy as np, os
from PIL import Image
pairs=[(245,246),(359,360),(509,510),(599,600),(689,690),(779,780),(869,870),(1019,1020)]
def load(f):
    return np.asarray(Image.open(f"cut_{f}.png").convert("L")).astype(np.int16)
print(f"{'pair':<12}{'mean':>7}{'p99':>7}{'>24%':>8}{'L_a':>7}{'L_b':>7}")
for a,b in pairs:
    A,B=load(a),load(b)
    d=np.abs(A-B)
    print(f"{a}->{b:<8}{d.mean():7.2f}{np.percentile(d,99):7.1f}{(d>24).mean()*100:7.2f}%{A.mean():7.1f}{B.mean():7.1f}")
for f in [245,246,359,360,509,510,599,600,689,690,779,780,869,870,1019,1020]:
    im=Image.open(f"cut_{f}.png")
    print(f, im.size)
