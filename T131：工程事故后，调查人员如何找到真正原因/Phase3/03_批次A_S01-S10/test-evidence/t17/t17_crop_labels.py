from PIL import Image
a=Image.open("s09_f149.png")
a.crop((820,570,1420,720)).resize((1200,300),Image.LANCZOS).save("_zoom_s09_labels.png")
b=Image.open("s07_f089.png")
b.crop((930,490,1160,640)).resize((690,450),Image.LANCZOS).save("_zoom_s07_value.png")
c=Image.open("s08_f089.png")
c.crop((1000,500,1260,620)).resize((780,360),Image.LANCZOS).save("_zoom_s08_delta.png")
print("ok")
