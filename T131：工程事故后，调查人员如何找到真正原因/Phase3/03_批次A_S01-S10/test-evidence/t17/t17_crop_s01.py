from PIL import Image
im=Image.open(r"..\t16_2\s01_f089.png")
# slot 296,240 640x480 ; dot at 0.616,0.563 -> 296+394=690, 240+270=510
im.crop((520,380,900,700)).resize((760,640),Image.LANCZOS).save("_zoom_s01_dot.png")
im.crop((780,560,960,680)).resize((540,360),Image.LANCZOS).save("_zoom_s01_scale.png")
print("ok")
