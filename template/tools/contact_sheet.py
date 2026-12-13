# usage: python tools/contact_sheet.py out.png <scale> img1.png img2.png ...
# Tiles images left-to-right (max 6 per row) with frame labels. Used for visual QA.
import sys, os
from PIL import Image, ImageDraw
out, scale, files = sys.argv[1], float(sys.argv[2]), sys.argv[3:]
ims = [Image.open(f).convert('RGB') for f in files]
w, h = int(ims[0].width * scale), int(ims[0].height * scale)
cols = min(6, len(ims))
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * w + (cols + 1) * 8, rows * (h + 26) + 8), (24, 20, 18))
d = ImageDraw.Draw(sheet)
for i, (im, f) in enumerate(zip(ims, files)):
    x = 8 + (i % cols) * (w + 8)
    y = 8 + (i // cols) * (h + 26)
    sheet.paste(im.resize((w, h), Image.LANCZOS), (x, y + 18))
    d.text((x + 2, y + 2), os.path.basename(f)[:-4], fill=(240, 230, 210))
sheet.save(out)
print('sheet', out, sheet.size)
