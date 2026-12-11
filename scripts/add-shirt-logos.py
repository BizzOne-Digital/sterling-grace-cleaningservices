# Adds a clean gold "SG" chest logo (letters only, embroidery style) to uniform shirts.
# Always reads untouched photos from assets-source/originals, so it is safe to re-run.
#
# Usage:
#   python scripts/add-shirt-logos.py assets-source/originals public/images C:/Windows/Fonts/georgiab.ttf
#
# SPOTS use a 1000px-wide reference frame: (center_x, center_y, logo_width, rotation_deg).
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

SRC, DST, FONT = sys.argv[1], sys.argv[2], sys.argv[3]

SPOTS = {
    "hero/hero-team": [(652, 238, 58, -4), (140, 207, 24, 0), (386, 203, 15, 0), (842, 217, 24, 0)],
    "hero/hero-mobile": [(520, 650, 120, -8)],
    "about/glass-cleaning": [(402, 792, 52, 0)],
    "services/residential-cleaning": [(333, 155, 44, 0)],
    "services/commercial-cleaning": [(522, 252, 58, -6), (852, 168, 28, 0)],
    "services/deep-cleaning": [(383, 230, 46, -4), (748, 280, 36, 0)],
    "services/custom-cleaning": [(492, 215, 46, -6), (812, 154, 24, 0)],
    # These two had small logos already; the larger mark covers them for consistency.
    "services/move-in-move-out": [(198, 141, 28, 0), (623, 311, 34, -4)],
    "services/post-construction": [(249, 183, 28, 0), (613, 160, 42, 0)],
}


def letters_mark():
    """High-resolution 'SG' in a bold serif, cropped tight, as an alpha mask."""
    font = ImageFont.truetype(FONT, 400)
    canvas = Image.new("L", (1200, 600), 0)
    d = ImageDraw.Draw(canvas)
    s_box = d.textbbox((0, 0), "S", font=font)
    d.text((40, 60), "S", font=font, fill=255)
    d.text((40 + (s_box[2] - s_box[0]) - 18, 60), "G", font=font, fill=255)  # slight overlap, tight pair
    return canvas.crop(canvas.getbbox())


mask = letters_mark()
grad = Image.linear_gradient("L").resize(mask.size)
hi, lo = (236, 204, 124), (178, 140, 66)  # gold thread with a soft sheen
gold = Image.merge("RGB", [grad.point(lambda v, i=i: int(hi[i] + (lo[i] - hi[i]) * v / 255)) for i in range(3)])
gold.putalpha(mask.point(lambda v: int(v * 0.95)))

for name, spots in SPOTS.items():
    im = Image.open(f"{SRC}/{name}.webp").convert("RGBA")
    k = im.width / 1000
    for cx, cy, w, rot in spots:
        W = max(10, round(w * k))
        H = round(W * gold.height / gold.width)
        g = gold.resize((W, H), Image.LANCZOS).rotate(rot, resample=Image.BICUBIC, expand=True)
        g = g.filter(ImageFilter.GaussianBlur(0.3 * k))  # thread softness
        shadow = Image.new("RGBA", g.size, (0, 0, 0, 0))
        shadow.putalpha(g.getchannel("A").point(lambda v: int(v * 0.35)))
        x, y = round(cx * k - g.width / 2), round(cy * k - g.height / 2)
        im.alpha_composite(shadow, (x + max(1, round(k)), y + max(1, round(k))))
        im.alpha_composite(g, (x, y))
    im.convert("RGB").save(f"{DST}/{name}.webp", quality=88, method=6)
    print("ok", name)
