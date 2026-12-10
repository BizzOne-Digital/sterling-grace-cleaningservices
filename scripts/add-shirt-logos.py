# Usage: python scripts/add-shirt-logos.py assets-source/originals public/images public/images/branding/sterling-grace-mark.png
# Adds a gold SG chest logo to uniform shirts. Coordinates are in a 1000px-wide
# reference frame: (center_x, center_y, logo_width, rotation_degrees).
import sys
from PIL import Image, ImageFilter, ImageEnhance
SRC, DST, MARK = sys.argv[1], sys.argv[2], sys.argv[3]
SPOTS = {
  "hero/hero-team":            [(652,236,44,-4),(140,207,18,0),(386,203,12,0),(842,217,18,0)],
  "hero/hero-mobile":          [(520,650,92,-8)],
  "about/glass-cleaning":      [(402,792,40,0)],
  "services/residential-cleaning": [(333,152,34,0)],
  "services/commercial-cleaning":  [(522,250,44,-6),(852,166,22,0)],
  "services/deep-cleaning":    [(383,228,34,-4),(748,278,28,0)],
  "services/custom-cleaning":  [(492,213,34,-6),(812,152,18,0)],
}
mark = Image.open(MARK).convert("RGBA")
a = mark.getchannel("A")
# gold embroidery colour with a soft top-to-bottom sheen
grad = Image.linear_gradient("L").resize(mark.size)
gold_hi, gold_lo = (232,200,120), (176,138,66)
gold = Image.merge("RGB", [grad.point(lambda v, i=i: int(gold_hi[i] + (gold_lo[i]-gold_hi[i]) * v / 255)) for i in range(3)])
gold.putalpha(a.point(lambda v: int(v * 0.93)))
for name, spots in SPOTS.items():
    im = Image.open(f"{SRC}/{name}.webp").convert("RGBA")
    k = im.width / 1000
    for cx, cy, w, rot in spots:
        W = max(8, round(w * k)); H = round(W * mark.height / mark.width)
        g = gold.resize((W, H), Image.LANCZOS).rotate(rot, resample=Image.BICUBIC, expand=True)
        g = g.filter(ImageFilter.GaussianBlur(0.35 * k))      # thread softness
        # subtle shading so it sits in the fabric, not on top of it
        sh = Image.new("RGBA", g.size, (0, 0, 0, 0)); sh.putalpha(g.getchannel("A").point(lambda v: int(v * 0.35)))
        x, y = round(cx * k - g.width / 2), round(cy * k - g.height / 2)
        im.alpha_composite(sh, (x + max(1, round(k)), y + max(1, round(k))))
        im.alpha_composite(g, (x, y))
    im.convert("RGB").save(f"{DST}/{name}.webp", quality=88, method=6)
    print("ok", name)
