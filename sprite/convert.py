import numpy as np
from PIL import Image
from collections import Counter

def extract_palette(img, max_colors=16):
    img = img.convert("RGB")
    pixels = np.array(img).reshape(-1, 3)
    most_common = Counter(map(tuple, pixels)).most_common(max_colors)
    return [color for color, _ in most_common]

# === Carregar imagens ===
morrigan_original = Image.open("morrigan.png").convert("RGB")
morrigan_snk = Image.open("gpt-morrigan.png").convert("RGB")

# === Escalar sprite original para maior densidade ===
scale_factor = 2  # você pode testar 2x, 3x ou 4x
morrigan_scaled = morrigan_original.resize(
    (morrigan_original.width * scale_factor,
     morrigan_original.height * scale_factor),
    Image.NEAREST
)

# === Extrair paletas ===
palette_orig = extract_palette(morrigan_original, max_colors=16)
palette_snk  = extract_palette(morrigan_snk, max_colors=16)

palette_map = {orig: snk for orig, snk in zip(palette_orig, palette_snk)}

# === Recolor com base no mapa ===
def recolor_image(img, palette_map):
    arr = np.array(img)
    h, w, _ = arr.shape
    new_img = np.zeros_like(arr)
    
    for y in range(h):
        for x in range(w):
            px = tuple(arr[y, x])
            if px in palette_map:
                new_img[y, x] = palette_map[px]
            else:
                closest = min(palette_map.keys(), key=lambda k: sum((p - q) ** 2 for p, q in zip(px, k)))
                new_img[y, x] = palette_map[closest]
    
    return Image.fromarray(new_img)

#morrigan_final = recolor_image(morrigan_scaled, palette_map)
#morrigan_final.save("morrigan_converted_snk.png")
morrigan_scaled.save("morrigan_scaled_snk.png")
