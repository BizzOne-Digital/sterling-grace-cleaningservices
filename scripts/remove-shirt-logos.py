# Removes the small gold logos that were baked into two AI-generated photos,
# leaving plain green shirts. Reads/writes untouched originals -> public images.
# Usage: python scripts/remove-shirt-logos.py assets-source/originals public/images
import sys
import cv2
import numpy as np

SRC, DST = sys.argv[1], sys.argv[2]
# Tight logo boxes (x0, y0, x1, y1) in a 1000px-wide frame. Kept small so skin is never touched.
LOGOS = {
    "services/move-in-move-out": [(187, 130, 211, 153), (612, 297, 636, 330)],
    "services/post-construction": [(240, 172, 261, 191), (601, 149, 626, 175)],
}

for name, spots in LOGOS.items():
    img = cv2.imread(f"{SRC}/{name}.webp")
    k = img.shape[1] / 1000
    b, g, r = [c.astype(int) for c in cv2.split(img)]
    gold = (r > 95) & (r > b + 35) & (g > 70)          # gold/yellow thread, not green fabric
    mask = np.zeros(img.shape[:2], np.uint8)
    for bx0, by0, bx1, by1 in spots:
        x0, x1 = int(bx0 * k), int(bx1 * k)
        y0, y1 = int(by0 * k), int(by1 * k)
        mask[y0:y1, x0:x1] = gold[y0:y1, x0:x1].astype(np.uint8) * 255
    mask = cv2.dilate(mask, np.ones((5, 5), np.uint8), iterations=1)
    out = cv2.inpaint(img, mask, 9, cv2.INPAINT_TELEA)
    # soften the patched area slightly so it matches fabric texture
    blur = cv2.GaussianBlur(out, (5, 5), 0)
    soft = cv2.GaussianBlur(mask, (15, 15), 0)[..., None] / 255.0
    out = (out * (1 - soft) + blur * soft).astype(np.uint8)
    cv2.imwrite(f"{DST}/{name}.webp", out, [cv2.IMWRITE_WEBP_QUALITY, 90])
    print("ok", name, int(mask.sum() / 255), "px patched")
