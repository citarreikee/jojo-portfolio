"""Convert one uploaded photo to a web-sized, metadata-free WebP."""
import sys
from PIL import Image, ImageOps
Image.MAX_IMAGE_PIXELS = 60_000_000
with Image.open(sys.argv[1]) as original:
    if getattr(original, 'is_animated', False):
        raise ValueError('Please upload a still photograph.')
    image = ImageOps.exif_transpose(original)
    image.thumbnail((1920, 1920), Image.Resampling.LANCZOS)
    image = image.convert('RGBA' if 'A' in image.getbands() else 'RGB')
    image.info.clear()
    image.save(sys.argv[2], 'WEBP', quality=85, method=6, exif=b'')
with Image.open(sys.argv[2]) as check:
    check.verify()
