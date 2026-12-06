from PIL import Image
import numpy as np
files=["s03_f119.png","s04_f149.png","s05_f089.png","s06_f089.png","s07_f089.png","s08_f089.png","s09_f149.png","s10_f179.png"]
print(f"{'file':<14}{'上1/3':>7}{'中1/3':>7}{'下1/3':>7}{'右半':>7}{'左下象限':>9}")
for f in files:
    g=np.asarray(Image.open(f).convert("L")).astype(int)
    ink=g>60
    H=h=g.shape[0]; W=w=g.shape[1]
    t=ink[:H//3].mean()*100; m=ink[H//3:2*H//3].mean()*100; b=ink[2*H//3:].mean()*100
    r=ink[:,W//2:].mean()*100
    lb=ink[2*H//3:, :W//2].mean()*100
    print(f"{f:<14}{t:7.2f}{m:7.2f}{b:7.2f}{r:7.2f}{lb:9.2f}")
