"""Cut the swash K out of the Wix logo and make a circle badge (ivory K on ink) at icon sizes.

Usage: python3 -I scripts/icons/make_icons.py assets-raw/wix-export/Logo.png public
(then delete public/preview.png and public/icon-96.png, which the site does not use)
"""
import sys
from PIL import Image, ImageDraw, ImageChops
src, out = sys.argv[1], sys.argv[2]
logo = Image.open(src).convert('L')
# K lives in the left part of the wordmark; BEAUTY starts around x=600 but sits only above y~490,
# the K's tail sweeps right below that. Take the region left of BEAUTY plus the tail below it.
mask = logo.point(lambda v: 255 if v > 110 else 0)
region = Image.new('L', logo.size, 0)
d = ImageDraw.Draw(region)
d.rectangle([300, 280, 600, 700], fill=255)      # stem + arms
d.rectangle([600, 560, 760, 700], fill=255)      # tail (below ZONE line)
k = ImageChops.multiply(mask, region)
bbox = k.getbbox(); print('K bbox', bbox)
# soft alpha from the original grey levels (keeps antialiasing)
alpha = ImageChops.multiply(logo.point(lambda v: max(0, min(255, int((v - 40) * 255 / 180)))), region).crop(bbox)
kw, kh = alpha.size
S = 1024
INK, IVORY = (43, 38, 32, 255), (247, 242, 234, 255)
def badge(circle=True):
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    bg = Image.new('L', (S, S), 0)
    ImageDraw.Draw(bg).ellipse([0, 0, S - 1, S - 1], fill=255) if circle else ImageDraw.Draw(bg).rectangle([0, 0, S, S], fill=255)
    img.paste(INK, (0, 0), bg)
    scale = (S * 0.56) / kh
    a = alpha.resize((round(kw * scale), round(kh * scale)), Image.LANCZOS)
    # optical centre: the tail pulls the K right, so nudge left a bit
    x = (S - a.width) // 2 - round(S * 0.02); y = (S - a.height) // 2
    img.paste(IVORY, (x, y), a)
    return img
c = badge(True); sq = badge(False)
for n in (48, 96, 192, 512): c.resize((n, n), Image.LANCZOS).save(f'{out}/icon-{n}.png', optimize=True)
sq.convert('RGB').resize((180, 180), Image.LANCZOS).save(f'{out}/apple-touch-icon.png', optimize=True)
c.save(f'{out}/favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])
c.resize((256, 256), Image.LANCZOS).save(f'{out}/preview.png')
